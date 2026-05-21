import redis from "../../../redis/redisClient";

const isMaterialAlreadyExistHelper = async (id: string): Promise<boolean> => {
  try {
    if (!id) return false;

    const exists = await redis.exists(`raw_material:item:${id}`);

    return exists === 1;
  } catch (error) {
    console.error("Redis EXISTS Error:", error);
    return false;
  }
};

export default isMaterialAlreadyExistHelper;