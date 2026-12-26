export function predictionResult<T extends object>(response: {
  prediction: T;
  savedToDatabase: boolean;
  saveFailed?: boolean;
}) {
  return {
    ...response.prediction,
    savedToDatabase: response.savedToDatabase === true,
    saveFailed: response.saveFailed === true,
  };
}
