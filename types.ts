export interface UploadedFile {
  name: string;
  type: string;
  data: string; // Base64 string without prefix for API, or absolute for preview if needed
  previewUrl: string;
}

export interface WebsiteSection {
  title: string;
  content: string;
}

export interface WebsitePlan {
  title: string;
  subtitle: string;
  targetAudience: string;
  colorPalette: string;
  sections: WebsiteSection[];
  imagePrompt: string; // Prompt for the hero/main image
}

export interface GeneratedWebsite {
  html: string;
  css: string; // Optional if embedded
  heroImageBase64: string; // The AI generated image
}

export enum AppStep {
  UPLOAD = 'UPLOAD',
  ANALYZING = 'ANALYZING',
  GENERATING_IMAGE = 'GENERATING_IMAGE',
  CODING = 'CODING',
  PREVIEW = 'PREVIEW'
}

// Declare JSZip on window since we load it via CDN
declare global {
  interface Window {
    JSZip: any;
  }
}