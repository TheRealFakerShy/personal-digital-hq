// Native email/password accounts do not need a remote social-provider directory.
// Waline 1.43.4 fetches this metadata before handling every request.
export const localOAuthServicesURL = 'data:application/json,%7B%22services%22%3A%5B%5D%7D';
