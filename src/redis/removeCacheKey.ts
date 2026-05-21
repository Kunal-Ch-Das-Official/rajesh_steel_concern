import redis from "./redisClient";

async function removeCacheKey(key: string) {
  try {
    const keyExists = await redis.exists(key);
    if (keyExists === 1) {
      const result = await redis.del(key);
      if (result > 0) {
        console.log(`Key ${key} was deleted successfully.`);
      } else {
        console.log(`Key ${key} does not exist.`);
      }
    } else {
      console.log("Key dose'nt exists!");
    }
  } catch (error) {
    console.error("Error deleting key:", error);
  }
}
export default removeCacheKey;