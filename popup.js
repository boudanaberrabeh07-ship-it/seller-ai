
const productInfo = document.getElementById("productInfo");
const analyzeBtn = document.getElementById("analyzeBtn");
const result = document.getElementById("result");

let currentProduct = null;

function showResult(message) {
  result.hidden = false;
  result.textContent = message;
}

analyzeBtn.addEventListener("click", async () => {
  analyzeBtn.disabled = true;
  analyzeBtn.textContent = "Analyzing page...";

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab || !tab.id || !tab.url.startsWith("http")) {
      throw new Error("Please open a normal product webpage first.");
    }

    const response = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const getMeta = (selector) =>
          document.querySelector(selector)?.content || "";

        let price = "";
        let currency = "";

        // Read product information from structured data
        const scripts = document.querySelectorAll(
          'script[type="application/ld+json"]'
        );

        for (const script of scripts) {
          try {
            const data = JSON.parse(script.textContent);

            const products = Array.isArray(data)
              ? data
              : data["@graph"]
                ? data["@graph"]
                : [data];

            for (const item of products) {
              if (item["@type"] === "Product" ||
                  (Array.isArray(item["@type"]) &&
                   item["@type"].includes("Product"))) {

                const offer = Array.isArray(item.offers)
                  ? item.offers[0]
                  : item.offers;

                if (offer) {
                  price = offer.price || "";
                  currency = offer.priceCurrency || "";
                }
              }
            }
          } catch (error) {
            // Ignore invalid structured data
          }
        }

        return {
          title:
            getMeta('meta[property="og:title"]') ||
            document.title,

          description:
            getMeta('meta[name="description"]') ||
            getMeta('meta[property="og:description"]'),

          image:
            getMeta('meta[property="og:image"]'),

          price:
            price ||
            getMeta('meta[property="product:price:amount"]'),

          currency:
            currency ||
            getMeta('meta[property="product:price:currency"]'),

          url: location.href,

          pageText: document.body.innerText
            .replace(/\s+/g, " ")
            .slice(0, 5000)
        };
      }
    });

    currentProduct = response[0].result;

    productInfo.textContent =
      "Product: " + currentProduct.title +
      "\nPrice: " +
      (currentProduct.price
        ? currentProduct.price + " " + currentProduct.currency
        : "Not detected") +
      "\nDescription: " +
      (currentProduct.description || "Not available");

    showResult(
      "PRODUCT EXTRACTED SUCCESSFULLY\n\n" +
      "Title: " + currentProduct.title +
      "\nURL: " + currentProduct.url +
      "\nPrice: " + (currentProduct.price || "Not detected") +
      "\n\nYou can now use the marketing tools."
    );

  } catch (error) {
    showResult("ERROR: " + error.message);
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = "Analyze Current Page →";
  }
});

// Marketing tools: preparation for the next development stage

document.getElementById("adsBtn").addEventListener("click", () => {
  if (!currentProduct) {
    showResult("Please analyze a product page first.");
    return;
  }

  showResult("Ad Copy Generator\n\nProduct: " +
    currentProduct.title +
    "\n\nAI generation will be connected in the next stage.");
});

document.getElementById("videoBtn").addEventListener("click", () => {
  if (!currentProduct) {
    showResult("Please analyze a product page first.");
    return;
  }

  showResult("UGC Video Script\n\nProduct: " +
    currentProduct.title +
    "\n\nVideo generation will be connected in the next stage.");
});

document.getElementById("audienceBtn").addEventListener("click", () => {
  if (!currentProduct) {
    showResult("Please analyze a product page first.");
    return;
  }

  showResult("Target Audience\n\nProduct: " +
    currentProduct.title +
    "\n\nAudience analysis will be connected in the next stage.");
});


