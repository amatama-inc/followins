export const isPaymentsEnabled = (): boolean => {
  return process.env.NEXT_PUBLIC_ENABLE_PAYMENTS === 'true';
};

export const isAdsEnabled = (): boolean => {
  return process.env.NEXT_PUBLIC_ENABLE_ADS === 'true';
};
