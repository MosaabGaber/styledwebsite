/** Fixed locale: with the phone's own, Arabic phones write other digits than the server and React reports error #418. */
export const formatPrice = (amount: number) => amount.toLocaleString("en-US");
