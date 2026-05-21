import "dotenv/config";
const environment = {
  PORT: process.env.PORT || 5000,
  RUNTIME_ENVIRONMENT: process.env.RUNTIME_ENVIRONMENT || "nodejs",
  NODE_ENV: process.env.NODE_ENV || "development",

  // Database url credential
  DATABASE_URL_DOCKER: process.env.DATABASE_URL_DOCKER as string,
  DATABASE_URL_NODE: process.env.DATABASE_URL_NODE as string,
  DATABASE_URL_PRODUCTION: process.env.DATABASE_URL_PRODUCTION as string,
  DATABASE_URL_TEST: process.env.DATABASE_URL_TEST as string,

  // Redis credential

  REDIS_URL_DOCKER: process.env.REDIS_URL_DOCKER as string,
  REDIS_URL_NODE: process.env.REDIS_URL_NODE as string,
  REDIS_URL_PRODUCTION: process.env.REDIS_URL_PRODUCTION as string,
  REDIS_URL_TEST: process.env.REDIS_URL_TEST as string,



  SMTP_PROTOCOL: process.env.SMTP_PROTOCOL || "smtp",
  SMTP_PORT: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 465,
  SMTP_SENDER: process.env.SMTP_SENDER || "",
  SMTP_PASS: process.env.SMTP_PASS || "",



  JWT_SECRET: process.env.JWT_SECRET || "",


  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_CLOUD_SECRET: process.env.CLOUDINARY_CLOUD_SECRET || "",


  RAJESH_STEEL_CONCERN_CLIENT_URL:
    process.env.RAJESH_STEEL_CONCERN_CLIENT_URL || "",

    
  GOOGLE_AUTH_CLIENT_ID: process.env.GOOGLE_AUTH_CLIENT_ID || "",
  GOOGLE_AUTH_CLIENT_SECRET: process.env.GOOGLE_AUTH_CLIENT_SECRET || "",
  GOOGLE_AUTH_PROVIDER_URL: process.env.GOOGLE_AUTH_PROVIDER_URL || "",

  // Director emails
  DIRECTOR_EMAIL_ONE: process.env.DIRECTOR_EMAIL_ONE as string,
  DIRECTOR_EMAIL_TWO: process.env.DIRECTOR_EMAIL_TWO as string,
  DIRECTOR_EMAIL_THREE: process.env.DIRECTOR_EMAIL_THREE as string,
  DIRECTOR_EMAIL_FOUR: process.env.DIRECTOR_EMAIL_FOUR as string,
  DIRECTOR_EMAIL_FIVE: process.env.DIRECTOR_EMAIL_FIVE as string,

  VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY as string,
  VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY as string,
  VAPID_SUBJECT:process.env.VAPID_SUBJECT as string
};

const envConfig = Object.freeze(environment);

export default envConfig;
