const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");

const DATA_FILE = path.join(__dirname, "..", "data", "marketplace.json");

async function ensureStore() {
  try {
    await fs.access(DATA_FILE);
  } catch (_error) {
    const initialData = { listings: [], offers: [] };
    await fs.writeFile(DATA_FILE, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

async function readStore() {
  await ensureStore();
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

async function writeStore(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}

async function createListing({ seller, title, description, price, tradeFor }) {
  const store = await readStore();
  const listing = {
    id: randomUUID(),
    seller,
    title,
    description,
    price: Number(price || 0),
    tradeFor: tradeFor || "",
    status: "active",
    buyer: null,
    createdAt: new Date().toISOString(),
  };

  store.listings.unshift(listing);
  await writeStore(store);
  return listing;
}

async function getActiveListings() {
  const store = await readStore();
  return store.listings.filter((item) => item.status === "active");
}

async function getListingById(listingId) {
  const store = await readStore();
  return store.listings.find((item) => item.id === listingId) || null;
}

async function buyListing({ listingId, buyer }) {
  const store = await readStore();
  const listing = store.listings.find((item) => item.id === listingId);
  if (!listing) throw new Error("Listing not found.");
  if (listing.status !== "active") throw new Error("Listing is not available.");
  if (listing.seller === buyer) throw new Error("You cannot buy your own listing.");

  listing.status = "sold";
  listing.buyer = buyer;
  listing.soldAt = new Date().toISOString();

  await writeStore(store);
  return listing;
}

async function createTradeOffer({ listingId, fromUser, offeredItem }) {
  const store = await readStore();
  const listing = store.listings.find((item) => item.id === listingId);
  if (!listing) throw new Error("Listing not found.");
  if (listing.status !== "active") throw new Error("Listing is not available.");
  if (listing.seller === fromUser) throw new Error("You cannot trade on your own listing.");

  const offer = {
    id: randomUUID(),
    listingId,
    toUser: listing.seller,
    fromUser,
    offeredItem,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  store.offers.unshift(offer);
  await writeStore(store);
  return offer;
}

async function getOffersForUser(username) {
  const store = await readStore();
  return store.offers.filter((offer) => offer.toUser === username);
}

async function respondToOffer({ offerId, username, action }) {
  const store = await readStore();
  const offer = store.offers.find((item) => item.id === offerId);
  if (!offer) throw new Error("Offer not found.");
  if (offer.toUser !== username) throw new Error("Unauthorized offer action.");
  if (offer.status !== "pending") throw new Error("Offer already finalized.");

  offer.status = action === "accept" ? "accepted" : "rejected";
  offer.respondedAt = new Date().toISOString();

  if (offer.status === "accepted") {
    const listing = store.listings.find((item) => item.id === offer.listingId);
    if (listing && listing.status === "active") {
      listing.status = "traded";
      listing.buyer = offer.fromUser;
      listing.soldAt = new Date().toISOString();
    }
  }

  await writeStore(store);
  return offer;
}

module.exports = {
  createListing,
  getActiveListings,
  getListingById,
  buyListing,
  createTradeOffer,
  getOffersForUser,
  respondToOffer,
};
