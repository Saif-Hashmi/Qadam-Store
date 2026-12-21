/* =========================================================
   QADAM — site configuration
   ---------------------------------------------------------
   AWS S3 integration:
   After you upload the /images folder to your S3 bucket, change
   IMAGE_BASE_URL to the bucket URL so every product image is
   served from Amazon S3 instead of the EC2 server, e.g.

   const IMAGE_BASE_URL = "https://qadam-store-assets.s3.ap-south-1.amazonaws.com/images/";

   Keep the trailing slash.
   ========================================================= */
const IMAGE_BASE_URL = "https://qadam-store-assets-saif.s3.ap-southeast-2.amazonaws.com/images/";

const STORE = {
  name: "Qadam",
  currency: "Rs",
  freeShippingOver: 25000,
  shippingFee: 450,
};
