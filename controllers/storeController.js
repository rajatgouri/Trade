const {
  getProducts,
  searchProducts,
  getCollections,
  getCollectionByHandle,
  getProductByHandle,
  createCart,
  addCartLines,
  updateCartLines,
  removeCartLines,
  getCart,
} = require("../src/shopify");
const {
  createListing,
  getActiveListings,
  buyListing,
  createTradeOffer,
  getOffersForUser,
  respondToOffer,
} = require("../src/marketplace");

async function showHome(req, res) {
  const searchQuery = (req.query.q || "").trim();
  const sortBy = (req.query.sort || "featured").trim();

  try {
    const products = searchQuery
      ? await searchProducts(searchQuery, 24, sortBy)
      : await getProducts(12, sortBy);
    return res.render("index", { products, error: null, searchQuery, sortBy });
  } catch (error) {
    return res.render("index", {
      products: [],
      error: error.message,
      searchQuery,
      sortBy,
    });
  }
}

async function showCollections(_req, res) {
  try {
    const collections = await getCollections(20);
    return res.render("collections", { collections, error: null });
  } catch (error) {
    return res.render("collections", { collections: [], error: error.message });
  }
}

async function showCollectionProducts(req, res) {
  const sortBy = (req.query.sort || "featured").trim();

  try {
    const collection = await getCollectionByHandle(req.params.handle, 24, sortBy);
    if (!collection) {
      return res.status(404).render("error", { message: "Collection not found." });
    }
    return res.render("collectionProducts", { collection, sortBy, error: null });
  } catch (error) {
    return res
      .status(500)
      .render("error", { message: error.message || "Failed to load collection." });
  }
}

async function showProduct(req, res) {
  try {
    const product = await getProductByHandle(req.params.handle);
    if (!product) {
      return res.status(404).render("error", { message: "Product not found." });
    }
    return res.render("product", { product });
  } catch (error) {
    return res.status(500).render("error", { message: error.message });
  }
}

async function showCart(req, res) {
  try {
    if (!req.session.cartId) {
      return res.render("cart", { cart: null, error: null });
    }
    const cart = await getCart(req.session.cartId);
    return res.render("cart", { cart, error: null });
  } catch (error) {
    return res.render("cart", { cart: null, error: error.message });
  }
}

async function addToCart(req, res) {
  const { variantId, quantity } = req.body;
  const qty = Number(quantity || 1);

  if (!variantId || qty < 1) {
    return res.status(400).render("error", { message: "Invalid cart payload." });
  }

  try {
    const lines = [{ merchandiseId: variantId, quantity: qty }];

    if (!req.session.cartId) {
      const cart = await createCart(lines);
      req.session.cartId = cart.id;
    } else {
      await addCartLines(req.session.cartId, lines);
    }

    return res.redirect("/cart");
  } catch (error) {
    return res.status(500).render("error", { message: error.message });
  }
}

async function updateCartItem(req, res) {
  const { lineId, quantity } = req.body;
  const qty = Number(quantity || 1);

  if (!req.session.cartId || !lineId || qty < 1) {
    return res.status(400).render("error", { message: "Invalid cart update request." });
  }

  try {
    await updateCartLines(req.session.cartId, [{ id: lineId, quantity: qty }]);
    return res.redirect("/cart");
  } catch (error) {
    return res.status(500).render("error", { message: error.message });
  }
}

async function removeCartItem(req, res) {
  const { lineId } = req.body;

  if (!req.session.cartId || !lineId) {
    return res.status(400).render("error", { message: "Invalid cart remove request." });
  }

  try {
    await removeCartLines(req.session.cartId, [lineId]);
    return res.redirect("/cart");
  } catch (error) {
    return res.status(500).render("error", { message: error.message });
  }
}

async function checkout(req, res) {
  try {
    if (!req.session.cartId) {
      return res.redirect("/");
    }
    const cart = await getCart(req.session.cartId);
    if (!cart?.checkoutUrl) {
      return res.status(400).render("error", { message: "Checkout is unavailable." });
    }
    return res.redirect(cart.checkoutUrl);
  } catch (error) {
    return res.status(500).render("error", { message: error.message });
  }
}

function health(_req, res) {
  res.json({ status: "ok" });
}

function showAccount(req, res) {
  return res.render("marketplace/account", {
    currentUser: req.session.username || "",
  });
}

function setAccount(req, res) {
  const username = (req.body.username || "").trim();
  if (!username || username.length < 3) {
    return res.status(400).render("error", {
      message: "Username must be at least 3 characters.",
    });
  }

  req.session.username = username;
  return res.redirect("/marketplace");
}

async function showMarketplace(req, res) {
  try {
    const listings = await getActiveListings();
    return res.render("marketplace/index", {
      listings,
      currentUser: req.session.username || "",
      success: req.query.success || "",
      error: req.query.error || "",
    });
  } catch (error) {
    return res.status(500).render("error", { message: error.message });
  }
}

function showNewListing(req, res) {
  if (!req.session.username) {
    return res.redirect("/account");
  }
  return res.render("marketplace/newListing", { currentUser: req.session.username });
}

async function createMarketplaceListing(req, res) {
  if (!req.session.username) {
    return res.redirect("/account");
  }

  const { title, description, price, tradeFor } = req.body;
  if (!title || !description) {
    return res.status(400).render("error", {
      message: "Title and description are required for listing.",
    });
  }

  try {
    await createListing({
      seller: req.session.username,
      title: title.trim(),
      description: description.trim(),
      price: Number(price || 0),
      tradeFor: (tradeFor || "").trim(),
    });
    return res.redirect("/marketplace?success=Listing created");
  } catch (error) {
    return res.status(500).render("error", { message: error.message });
  }
}

async function buyMarketplaceListing(req, res) {
  if (!req.session.username) {
    return res.redirect("/account");
  }

  try {
    await buyListing({
      listingId: req.body.listingId,
      buyer: req.session.username,
    });
    return res.redirect("/marketplace?success=Item purchased successfully");
  } catch (error) {
    return res.redirect(`/marketplace?error=${encodeURIComponent(error.message)}`);
  }
}

async function offerTrade(req, res) {
  if (!req.session.username) {
    return res.redirect("/account");
  }

  const { listingId, offeredItem } = req.body;
  if (!offeredItem || offeredItem.trim().length < 3) {
    return res.redirect("/marketplace?error=Trade offer needs item details");
  }

  try {
    await createTradeOffer({
      listingId,
      fromUser: req.session.username,
      offeredItem: offeredItem.trim(),
    });
    return res.redirect("/marketplace?success=Trade offer sent");
  } catch (error) {
    return res.redirect(`/marketplace?error=${encodeURIComponent(error.message)}`);
  }
}

async function showTradeOffers(req, res) {
  if (!req.session.username) {
    return res.redirect("/account");
  }

  try {
    const offers = await getOffersForUser(req.session.username);
    return res.render("marketplace/offers", {
      offers,
      currentUser: req.session.username,
      success: req.query.success || "",
      error: req.query.error || "",
    });
  } catch (error) {
    return res.status(500).render("error", { message: error.message });
  }
}

async function acceptTradeOffer(req, res) {
  if (!req.session.username) {
    return res.redirect("/account");
  }

  try {
    await respondToOffer({
      offerId: req.params.id,
      username: req.session.username,
      action: "accept",
    });
    return res.redirect("/marketplace/offers?success=Trade accepted");
  } catch (error) {
    return res.redirect(
      `/marketplace/offers?error=${encodeURIComponent(error.message)}`
    );
  }
}

async function rejectTradeOffer(req, res) {
  if (!req.session.username) {
    return res.redirect("/account");
  }

  try {
    await respondToOffer({
      offerId: req.params.id,
      username: req.session.username,
      action: "reject",
    });
    return res.redirect("/marketplace/offers?success=Trade rejected");
  } catch (error) {
    return res.redirect(
      `/marketplace/offers?error=${encodeURIComponent(error.message)}`
    );
  }
}

module.exports = {
  showHome,
  showCollections,
  showCollectionProducts,
  showProduct,
  showCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  checkout,
  health,
  showAccount,
  setAccount,
  showMarketplace,
  showNewListing,
  createMarketplaceListing,
  buyMarketplaceListing,
  offerTrade,
  showTradeOffers,
  acceptTradeOffer,
  rejectTradeOffer,
};
