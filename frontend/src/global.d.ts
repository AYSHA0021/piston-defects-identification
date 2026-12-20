export {};

declare global {
  interface Window {
    electronAPI: {
      selectImageFile: () => Promise<string | null>;
      selectMultipleImages: () => Promise<string[]>;
      saveResultFile: (data: any) => Promise<string | null>;
      platform: string;
      appVersion: string;
    };
  }
}