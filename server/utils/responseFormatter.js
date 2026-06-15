export const formatResponse = (data) => {
  return {
    success: true,
    timestamp: new Date().toISOString(),
    data
  };
};