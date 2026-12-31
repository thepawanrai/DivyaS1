export interface RecognitionLogo {
  id: string;
  name: string;
  src: string;
  wide?: boolean;
}

export const RECOGNITION_LOGOS: RecognitionLogo[] = [
  { id: 'daily-jagran', name: 'The Daily Jagran', src: '/assets/images/press/daily-jagran.png' },
  { id: 'news18', name: 'News18', src: '/assets/images/press/news18.png' },
  { id: 'hindustan-times', name: 'Hindustan Times', src: '/assets/images/press/hindustan-times.png', wide: true },
  { id: 'dailyhunt', name: 'dailyhunt', src: '/assets/images/press/dailyhunt.png' },
  { id: 'nbt', name: 'Navbharat Times (NBT)', src: '/assets/images/press/nbt.png' },
  { id: 'economic-times', name: 'The Economic Times', src: '/assets/images/press/economic-times.png', wide: true },
  { id: 'google-news', name: 'Google News', src: '/assets/images/press/google-news.png', wide: true },
  { id: 'zee-news', name: 'Zee News', src: '/assets/images/press/zee-news.png' },
  { id: 'mid-day', name: 'mid-day', src: '/assets/images/press/mid-day.png' },
  { id: 'lokmat-times', name: 'Lokmat Times', src: '/assets/images/press/lokmat-times.png', wide: true },
];
