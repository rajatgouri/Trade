const express = require("express");
const {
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
} = require("../controllers/storeController");

const router = express.Router();

router.get("/", showHome);
router.get("/collections", showCollections);
router.get("/collection/:handle", showCollectionProducts);
router.get("/product/:handle", showProduct);
router.get("/cart", showCart);
router.post("/cart/add", addToCart);
router.post("/cart/update", updateCartItem);
router.post("/cart/remove", removeCartItem);
router.get("/checkout", checkout);
router.get("/health", health);
router.get("/account", showAccount);
router.post("/account", setAccount);
router.get("/marketplace", showMarketplace);
router.get("/marketplace/new", showNewListing);
router.post("/marketplace/new", createMarketplaceListing);
router.post("/marketplace/buy", buyMarketplaceListing);
router.post("/marketplace/offer", offerTrade);
router.get("/marketplace/offers", showTradeOffers);
router.post("/marketplace/offers/:id/accept", acceptTradeOffer);
router.post("/marketplace/offers/:id/reject", rejectTradeOffer);

module.exports = router;
