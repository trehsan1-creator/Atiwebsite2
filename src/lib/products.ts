export interface ProductGalleryImage {
  src: string;
  alt?: string;
  caption?: string;
}

export interface ProductGalleryEntry {
  productId: string;
  productName: string;
  images: ProductGalleryImage[];
}

export const HARDWARE_PRODUCTS = {
  'fleet-acc-series': {
    id: 'fleet-acc-series',
    name: 'ردیاب سازمانی و تله‌متری سوئیچ',
    seriesCode: 'Teltonika FMB202',
    image: '/assets/aistudio/tracker_fleet_fmb202.webp',
  },
  'cold-chain-fuel-series': {
    id: 'cold-chain-fuel-series',
    name: 'ردیاب ایرانی (تولید داخل)',
    seriesCode: 'Ati Farzam RG303',
    image: '/assets/aistudio/tracker_transit_dual.webp',
  },
  'compact-vehicle-series': {
    id: 'compact-vehicle-series',
    name: 'ردیاب خودروی شخصی و پایه',
    seriesCode: 'Concox WeTrack2',
    image: '/assets/aistudio/tracker_compact_personal.webp',
  },
  'heavy-machinery-series': {
    id: 'heavy-machinery-series',
    name: 'ردیاب ماشین‌آلات سنگین و معدنی',
    seriesCode: 'Teltonika FMB120',
    image: '/assets/aistudio/tracker_heavy_fmb120.webp',
  },
  'magnetic-portable-series': {
    id: 'magnetic-portable-series',
    name: 'ردیاب آهنربایی پرتابل کانتینری',
    seriesCode: 'Jimi IoT AT1',
    image: '/assets/aistudio/tracker_magnetic_portable.webp',
  },
  'obd-diagnostic-series': {
    id: 'obd-diagnostic-series',
    name: 'ردیاب دیاگ پورت OBD-II',
    seriesCode: 'Teltonika FMB920',
    image: '/assets/aistudio/tracker_obd_fmb920.webp',
  },
};
