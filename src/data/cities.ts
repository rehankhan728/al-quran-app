import type { CityLocation } from '../types';
import punjabImg from '../assets/images/loc_punjab_badshahi_1798579652503.jpg';
import sindhImg from '../assets/images/loc_sindh_sea_1798579652560.jpg';
import kpImg from '../assets/images/loc_kp_mountains_1798579653711.jpg';
import balochistanImg from '../assets/images/loc_balochistan_hills_1798579653802.jpg';
import gbImg from '../assets/images/loc_gb_snow_peaks_1798579653720.jpg';
import ajkImg from '../assets/images/loc_ajk_valley_river_1798579654295.jpg';
import islamabadImg from '../assets/images/loc_islamabad_faisal_1798579654236.jpg';

export const PROVINCE_ORDER = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Gilgit-Baltistan',
  'Azad Kashmir',
  'Islamabad',
] as const;

export type PakistanProvince = (typeof PROVINCE_ORDER)[number];

export interface ProvinceMeta {
  id: PakistanProvince;
  name: string;
  subtitle: string;
  countBadge: string;
  image: string;
  isDirectSelect?: boolean;
}

export const PROVINCES_META: ProvinceMeta[] = [
  {
    id: 'Punjab',
    name: 'Punjab',
    subtitle: '41 Zila',
    countBadge: '41',
    image: punjabImg,
  },
  {
    id: 'Sindh',
    name: 'Sindh',
    subtitle: '30 Zila',
    countBadge: '30',
    image: sindhImg,
  },
  {
    id: 'Khyber Pakhtunkhwa',
    name: 'Khyber Pakhtunkhwa',
    subtitle: '35 Zila',
    countBadge: '35',
    image: kpImg,
  },
  {
    id: 'Balochistan',
    name: 'Balochistan',
    subtitle: '36 Zila',
    countBadge: '36',
    image: balochistanImg,
  },
  {
    id: 'Gilgit-Baltistan',
    name: 'Gilgit-Baltistan',
    subtitle: '17 Ilaqe',
    countBadge: '17',
    image: gbImg,
  },
  {
    id: 'Azad Kashmir',
    name: 'Azad Kashmir',
    subtitle: '10 Zila',
    countBadge: '10',
    image: ajkImg,
  },
  {
    id: 'Islamabad',
    name: 'Islamabad',
    subtitle: 'Capital Territory',
    countBadge: 'ICT',
    image: islamabadImg,
    isDirectSelect: true,
  },
];

// ============================================================
// 1. PUNJAB — 41 Districts (A to Z)
// ============================================================
export const PUNJAB_DISTRICTS: CityLocation[] = [
  { id: 'attock', name: 'Attock', province: 'Punjab', country: 'Pakistan', lat: 33.766, lng: 72.3609, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'bahawalnagar', name: 'Bahawalnagar', province: 'Punjab', country: 'Pakistan', lat: 29.9987, lng: 73.2536, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'bahawalpur', name: 'Bahawalpur', province: 'Punjab', country: 'Pakistan', lat: 29.3956, lng: 71.6836, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'bhakkar', name: 'Bhakkar', province: 'Punjab', country: 'Pakistan', lat: 31.6253, lng: 71.0657, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'chakwal', name: 'Chakwal', province: 'Punjab', country: 'Pakistan', lat: 32.9328, lng: 72.863, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'chiniot', name: 'Chiniot', province: 'Punjab', country: 'Pakistan', lat: 31.72, lng: 72.9789, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'dera-ghazi-khan', name: 'Dera Ghazi Khan', province: 'Punjab', country: 'Pakistan', lat: 30.0489, lng: 70.6455, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'faisalabad', name: 'Faisalabad', province: 'Punjab', country: 'Pakistan', lat: 31.4504, lng: 73.135, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'gujranwala', name: 'Gujranwala', province: 'Punjab', country: 'Pakistan', lat: 32.1877, lng: 74.1945, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'gujrat', name: 'Gujrat', province: 'Punjab', country: 'Pakistan', lat: 32.5731, lng: 74.075, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'hafizabad', name: 'Hafizabad', province: 'Punjab', country: 'Pakistan', lat: 32.0709, lng: 73.688, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'jhang', name: 'Jhang', province: 'Punjab', country: 'Pakistan', lat: 31.2781, lng: 72.3317, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'jhelum', name: 'Jhelum', province: 'Punjab', country: 'Pakistan', lat: 32.9425, lng: 73.7257, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kasur', name: 'Kasur', province: 'Punjab', country: 'Pakistan', lat: 31.1179, lng: 74.4408, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'khanewal', name: 'Khanewal', province: 'Punjab', country: 'Pakistan', lat: 30.3017, lng: 71.9321, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'khushab', name: 'Khushab', province: 'Punjab', country: 'Pakistan', lat: 32.2967, lng: 72.3525, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kot-adu', name: 'Kot Adu', province: 'Punjab', country: 'Pakistan', lat: 30.4691, lng: 70.967, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'lahore', name: 'Lahore', province: 'Punjab', country: 'Pakistan', lat: 31.5204, lng: 74.3587, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'layyah', name: 'Layyah', province: 'Punjab', country: 'Pakistan', lat: 30.9613, lng: 70.939, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'lodhran', name: 'Lodhran', province: 'Punjab', country: 'Pakistan', lat: 29.5383, lng: 71.6333, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'mandi-bahauddin', name: 'Mandi Bahauddin', province: 'Punjab', country: 'Pakistan', lat: 32.5861, lng: 73.4917, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'mianwali', name: 'Mianwali', province: 'Punjab', country: 'Pakistan', lat: 32.5839, lng: 71.537, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'multan', name: 'Multan', province: 'Punjab', country: 'Pakistan', lat: 30.1575, lng: 71.5249, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'murree', name: 'Murree', province: 'Punjab', country: 'Pakistan', lat: 33.907, lng: 73.3943, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'muzaffargarh', name: 'Muzaffargarh', province: 'Punjab', country: 'Pakistan', lat: 30.0703, lng: 71.1933, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'nankana-sahib', name: 'Nankana Sahib', province: 'Punjab', country: 'Pakistan', lat: 31.4492, lng: 73.7125, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'narowal', name: 'Narowal', province: 'Punjab', country: 'Pakistan', lat: 32.1014, lng: 74.8726, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'okara', name: 'Okara', province: 'Punjab', country: 'Pakistan', lat: 30.8081, lng: 73.4458, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'pakpattan', name: 'Pakpattan', province: 'Punjab', country: 'Pakistan', lat: 30.3431, lng: 73.3894, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'rahim-yar-khan', name: 'Rahim Yar Khan', province: 'Punjab', country: 'Pakistan', lat: 28.4212, lng: 70.2989, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'rajanpur', name: 'Rajanpur', province: 'Punjab', country: 'Pakistan', lat: 29.1041, lng: 70.3297, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'rawalpindi', name: 'Rawalpindi', province: 'Punjab', country: 'Pakistan', lat: 33.5651, lng: 73.0169, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sahiwal', name: 'Sahiwal', province: 'Punjab', country: 'Pakistan', lat: 30.6682, lng: 73.1114, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sargodha', name: 'Sargodha', province: 'Punjab', country: 'Pakistan', lat: 32.0836, lng: 72.6711, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sheikhupura', name: 'Sheikhupura', province: 'Punjab', country: 'Pakistan', lat: 31.7167, lng: 73.985, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sialkot', name: 'Sialkot', province: 'Punjab', country: 'Pakistan', lat: 32.4945, lng: 74.5229, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'talagang', name: 'Talagang', province: 'Punjab', country: 'Pakistan', lat: 32.9277, lng: 72.4158, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'taunsa', name: 'Taunsa', province: 'Punjab', country: 'Pakistan', lat: 30.7036, lng: 70.6505, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'toba-tek-singh', name: 'Toba Tek Singh', province: 'Punjab', country: 'Pakistan', lat: 30.9743, lng: 72.4827, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'vehari', name: 'Vehari', province: 'Punjab', country: 'Pakistan', lat: 30.045, lng: 72.3489, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'wazirabad', name: 'Wazirabad', province: 'Punjab', country: 'Pakistan', lat: 32.4428, lng: 74.12, tzOffset: 5, defaultMethod: 'Karachi' },
];

// ============================================================
// 2. SINDH — 30 Districts (A to Z)
// ============================================================
export const SINDH_DISTRICTS: CityLocation[] = [
  { id: 'badin', name: 'Badin', province: 'Sindh', country: 'Pakistan', lat: 24.6558, lng: 68.8383, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'dadu', name: 'Dadu', province: 'Sindh', country: 'Pakistan', lat: 26.7341, lng: 67.7795, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'ghotki', name: 'Ghotki', province: 'Sindh', country: 'Pakistan', lat: 28.0064, lng: 69.315, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'hyderabad-pk', name: 'Hyderabad', province: 'Sindh', country: 'Pakistan', lat: 25.396, lng: 68.3578, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'jacobabad', name: 'Jacobabad', province: 'Sindh', country: 'Pakistan', lat: 28.281, lng: 68.4388, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'jamshoro', name: 'Jamshoro', province: 'Sindh', country: 'Pakistan', lat: 25.4361, lng: 68.2802, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'karachi-central', name: 'Karachi Central', province: 'Sindh', country: 'Pakistan', lat: 24.9313, lng: 67.0422, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'karachi-east', name: 'Karachi East', province: 'Sindh', country: 'Pakistan', lat: 24.8934, lng: 67.0908, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'karachi-south', name: 'Karachi South', province: 'Sindh', country: 'Pakistan', lat: 24.8465, lng: 67.0281, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'karachi-west', name: 'Karachi West', province: 'Sindh', country: 'Pakistan', lat: 24.9502, lng: 66.9746, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kashmore', name: 'Kashmore', province: 'Sindh', country: 'Pakistan', lat: 28.4326, lng: 69.5836, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'keamari', name: 'Keamari', province: 'Sindh', country: 'Pakistan', lat: 24.8266, lng: 66.9745, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'khairpur', name: 'Khairpur', province: 'Sindh', country: 'Pakistan', lat: 27.5295, lng: 68.7592, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'korangi', name: 'Korangi', province: 'Sindh', country: 'Pakistan', lat: 24.8355, lng: 67.1292, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'larkana', name: 'Larkana', province: 'Sindh', country: 'Pakistan', lat: 27.559, lng: 68.212, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'malir', name: 'Malir', province: 'Sindh', country: 'Pakistan', lat: 24.9547, lng: 67.2066, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'matiari', name: 'Matiari', province: 'Sindh', country: 'Pakistan', lat: 25.5971, lng: 68.4467, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'mirpur-khas', name: 'Mirpur Khas', province: 'Sindh', country: 'Pakistan', lat: 25.5276, lng: 69.0159, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'naushahro-feroze', name: 'Naushahro Feroze', province: 'Sindh', country: 'Pakistan', lat: 26.8401, lng: 68.1227, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'qambar-shahdadkot', name: 'Qambar Shahdadkot', province: 'Sindh', country: 'Pakistan', lat: 27.5876, lng: 68.0007, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sanghar', name: 'Sanghar', province: 'Sindh', country: 'Pakistan', lat: 26.0466, lng: 68.9481, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'shaheed-benazirabad', name: 'Shaheed Benazirabad (Nawabshah)', province: 'Sindh', country: 'Pakistan', lat: 26.2442, lng: 68.41, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'shikarpur', name: 'Shikarpur', province: 'Sindh', country: 'Pakistan', lat: 27.9571, lng: 68.638, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sujawal', name: 'Sujawal', province: 'Sindh', country: 'Pakistan', lat: 24.6064, lng: 68.0719, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sukkur', name: 'Sukkur', province: 'Sindh', country: 'Pakistan', lat: 27.7052, lng: 68.8574, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'tando-allahyar', name: 'Tando Allahyar', province: 'Sindh', country: 'Pakistan', lat: 25.4605, lng: 68.7175, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'tando-muhammad-khan', name: 'Tando Muhammad Khan', province: 'Sindh', country: 'Pakistan', lat: 25.1239, lng: 68.5389, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'tharparkar', name: 'Tharparkar', province: 'Sindh', country: 'Pakistan', lat: 24.74, lng: 69.8, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'thatta', name: 'Thatta', province: 'Sindh', country: 'Pakistan', lat: 24.7461, lng: 67.9243, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'umerkot', name: 'Umerkot', province: 'Sindh', country: 'Pakistan', lat: 25.3616, lng: 69.7362, tzOffset: 5, defaultMethod: 'Karachi' },
];

// ============================================================
// 3. KHYBER PAKHTUNKHWA — 35 Districts (A to Z)
// ============================================================
export const KP_DISTRICTS: CityLocation[] = [
  { id: 'abbottabad', name: 'Abbottabad', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.1688, lng: 73.2215, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'bajaur', name: 'Bajaur', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.7865, lng: 71.5249, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'bannu', name: 'Bannu', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 32.9889, lng: 70.6027, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'battagram', name: 'Battagram', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.6772, lng: 73.0233, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'buner', name: 'Buner', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.4828, lng: 72.4956, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'charsadda', name: 'Charsadda', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.1482, lng: 71.7406, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'dera-ismail-khan', name: 'Dera Ismail Khan', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 31.8327, lng: 70.9024, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'hangu', name: 'Hangu', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 33.532, lng: 71.0595, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'haripur', name: 'Haripur', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 33.9946, lng: 72.9341, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'karak', name: 'Karak', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 33.1163, lng: 71.0935, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'khyber', name: 'Khyber', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.0882, lng: 71.1506, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kohat', name: 'Kohat', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 33.5889, lng: 71.4429, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kolai-palas-kohistan', name: 'Kolai-Palas Kohistan', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 35.091, lng: 73.014, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kurram', name: 'Kurram', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 33.8992, lng: 70.1008, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'lakki-marwat', name: 'Lakki Marwat', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 32.6079, lng: 70.9114, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'lower-chitral', name: 'Lower Chitral', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 35.8518, lng: 71.7864, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'lower-dir', name: 'Lower Dir', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.8439, lng: 71.8427, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'lower-kohistan', name: 'Lower Kohistan', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 35.1211, lng: 72.9718, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'malakand', name: 'Malakand', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.5656, lng: 71.9304, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'mansehra', name: 'Mansehra', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.3313, lng: 73.198, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'mardan', name: 'Mardan', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.1986, lng: 72.0404, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'mohmand', name: 'Mohmand', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.5356, lng: 71.2874, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'north-waziristan', name: 'North Waziristan', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 33.0053, lng: 70.0686, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'nowshera', name: 'Nowshera', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.0153, lng: 71.9747, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'orakzai', name: 'Orakzai', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 33.667, lng: 70.955, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'peshawar', name: 'Peshawar', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.0151, lng: 71.5249, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'shangla', name: 'Shangla', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.8872, lng: 72.6003, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'south-waziristan', name: 'South Waziristan', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 32.3019, lng: 69.5666, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'swabi', name: 'Swabi', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.1202, lng: 72.4698, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'swat', name: 'Swat', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.7717, lng: 72.36, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'tank', name: 'Tank', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 32.2175, lng: 70.3831, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'torghar', name: 'Torghar', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 34.518, lng: 72.811, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'upper-chitral', name: 'Upper Chitral', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 36.2833, lng: 72.5, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'upper-dir', name: 'Upper Dir', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 35.2074, lng: 71.8768, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'upper-kohistan', name: 'Upper Kohistan', province: 'Khyber Pakhtunkhwa', country: 'Pakistan', lat: 35.265, lng: 73.255, tzOffset: 5, defaultMethod: 'Karachi' },
];

// ============================================================
// 4. BALOCHISTAN — 36 Districts (A to Z)
// ============================================================
export const BALOCHISTAN_DISTRICTS: CityLocation[] = [
  { id: 'awaran', name: 'Awaran', province: 'Balochistan', country: 'Pakistan', lat: 26.4568, lng: 65.2314, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'barkhan', name: 'Barkhan', province: 'Balochistan', country: 'Pakistan', lat: 29.8977, lng: 69.5256, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'chagai', name: 'Chagai', province: 'Balochistan', country: 'Pakistan', lat: 29.2912, lng: 64.7024, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'chaman', name: 'Chaman', province: 'Balochistan', country: 'Pakistan', lat: 30.9177, lng: 66.4597, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'dera-bugti', name: 'Dera Bugti', province: 'Balochistan', country: 'Pakistan', lat: 29.0362, lng: 69.1585, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'duki', name: 'Duki', province: 'Balochistan', country: 'Pakistan', lat: 30.1536, lng: 68.5733, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'gwadar', name: 'Gwadar', province: 'Balochistan', country: 'Pakistan', lat: 25.1264, lng: 62.3225, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'harnai', name: 'Harnai', province: 'Balochistan', country: 'Pakistan', lat: 30.1005, lng: 67.9374, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'hub', name: 'Hub', province: 'Balochistan', country: 'Pakistan', lat: 25.0211, lng: 66.8902, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'jafarabad', name: 'Jafarabad', province: 'Balochistan', country: 'Pakistan', lat: 28.4426, lng: 68.2508, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'jhal-magsi', name: 'Jhal Magsi', province: 'Balochistan', country: 'Pakistan', lat: 28.2939, lng: 67.7429, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kachhi', name: 'Kachhi (Bolan)', province: 'Balochistan', country: 'Pakistan', lat: 29.1592, lng: 67.855, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kalat', name: 'Kalat', province: 'Balochistan', country: 'Pakistan', lat: 29.0266, lng: 66.5936, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kech-turbat', name: 'Kech (Turbat)', province: 'Balochistan', country: 'Pakistan', lat: 26.0031, lng: 63.0544, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kharan', name: 'Kharan', province: 'Balochistan', country: 'Pakistan', lat: 28.5833, lng: 65.4167, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'khuzdar', name: 'Khuzdar', province: 'Balochistan', country: 'Pakistan', lat: 27.8119, lng: 66.6114, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'killa-abdullah', name: 'Killa Abdullah', province: 'Balochistan', country: 'Pakistan', lat: 30.728, lng: 66.6612, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'killa-saifullah', name: 'Killa Saifullah', province: 'Balochistan', country: 'Pakistan', lat: 30.7008, lng: 68.3598, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kohlu', name: 'Kohlu', province: 'Balochistan', country: 'Pakistan', lat: 29.8965, lng: 69.2532, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'lasbela', name: 'Lasbela', province: 'Balochistan', country: 'Pakistan', lat: 25.8705, lng: 66.6229, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'loralai', name: 'Loralai', province: 'Balochistan', country: 'Pakistan', lat: 30.3705, lng: 68.5979, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'mastung', name: 'Mastung', province: 'Balochistan', country: 'Pakistan', lat: 29.7997, lng: 66.8455, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'musakhel', name: 'Musakhel', province: 'Balochistan', country: 'Pakistan', lat: 30.8594, lng: 69.8221, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'nasirabad', name: 'Nasirabad', province: 'Balochistan', country: 'Pakistan', lat: 28.5466, lng: 68.2231, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'nushki', name: 'Nushki', province: 'Balochistan', country: 'Pakistan', lat: 29.5522, lng: 66.0229, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'panjgur', name: 'Panjgur', province: 'Balochistan', country: 'Pakistan', lat: 26.9706, lng: 64.0887, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'pishin', name: 'Pishin', province: 'Balochistan', country: 'Pakistan', lat: 30.5818, lng: 66.9941, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'quetta', name: 'Quetta', province: 'Balochistan', country: 'Pakistan', lat: 30.1798, lng: 66.975, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sherani', name: 'Sherani', province: 'Balochistan', country: 'Pakistan', lat: 31.59, lng: 69.7, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sibi', name: 'Sibi', province: 'Balochistan', country: 'Pakistan', lat: 29.543, lng: 67.8773, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sohbatpur', name: 'Sohbatpur', province: 'Balochistan', country: 'Pakistan', lat: 28.5204, lng: 68.5434, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'surab', name: 'Surab', province: 'Balochistan', country: 'Pakistan', lat: 28.4928, lng: 66.2599, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'usta-muhammad', name: 'Usta Muhammad', province: 'Balochistan', country: 'Pakistan', lat: 28.1772, lng: 68.0437, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'washuk', name: 'Washuk', province: 'Balochistan', country: 'Pakistan', lat: 27.772, lng: 64.756, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'zhob', name: 'Zhob', province: 'Balochistan', country: 'Pakistan', lat: 31.3417, lng: 69.4486, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'ziarat', name: 'Ziarat', province: 'Balochistan', country: 'Pakistan', lat: 30.3824, lng: 67.7256, tzOffset: 5, defaultMethod: 'Karachi' },
];

// ============================================================
// 5. GILGIT-BALTISTAN — Exact 17 Ilaqe (exact requested order)
// ============================================================
export const GB_PLACES: CityLocation[] = [
  { id: 'astore', name: 'Astore', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.3667, lng: 74.85, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'chilas-diamer', name: 'Chilas Diamer', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.4206, lng: 74.0966, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'darel', name: 'Darel', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.6167, lng: 73.6833, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'tangir', name: 'Tangir', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.6833, lng: 73.4167, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'ghizer', name: 'Ghizer', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 36.1731, lng: 73.7604, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'gilgit', name: 'Gilgit', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.9208, lng: 74.3144, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'hunza', name: 'Hunza', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 36.3167, lng: 74.65, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'nagar', name: 'Nagar', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 36.2764, lng: 74.7325, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'skardu', name: 'Skardu', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.2971, lng: 75.6333, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'gamba-skardu', name: 'Gamba Skardu', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.334, lng: 75.537, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu', name: 'Roundu', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.6036, lng: 75.0441, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kachura', name: 'Kachura', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.4215, lng: 75.4436, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'satpara', name: 'Satpara', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.2386, lng: 75.6338, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'hussainabad-skardu', name: 'Hussainabad Skardu', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.2764, lng: 75.6562, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'shigar', name: 'Shigar', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.424, lng: 75.735, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'khaplu-ghanche', name: 'Khaplu Ghanche', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.161, lng: 76.337, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kharmang', name: 'Kharmang', province: 'Gilgit-Baltistan', country: 'Pakistan', lat: 35.1583, lng: 75.9508, tzOffset: 5, defaultMethod: 'Karachi' },
];

// ============================================================
// 5B. ROUNDU VALLEY — Exact 15 Places (exact requested order)
// Stak Nala (Istak) is ONE single card!
// ============================================================
export const ROUNDU_PLACES: CityLocation[] = [
  { id: 'roundu-dambudas', name: 'Dambudas', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.5955, lng: 75.0419, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-thowar', name: 'Thowar', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.5508, lng: 75.1536, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-stak-nala', name: 'Stak Nala (Istak)', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.647, lng: 74.996, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-tormik', name: 'Tormik', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.635, lng: 75.205, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-bilamik', name: 'Bilamik', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.588, lng: 75.098, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-gunji', name: 'Gunji', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.609, lng: 75.067, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-mindi', name: 'Mindi', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.582, lng: 75.118, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-basho-valley', name: 'Basho Valley', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.425, lng: 75.291, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-talu', name: 'Talu', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.612, lng: 74.938, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-talu-broq', name: 'Talu Broq', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.658, lng: 74.946, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-baghicha', name: 'Baghicha', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.533, lng: 75.211, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-yaulbu', name: 'Yaulbu', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.602, lng: 74.985, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-shengus', name: 'Shengus', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.676, lng: 74.888, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-harpoh', name: 'Harpoh', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.622, lng: 74.842, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'roundu-thorchay', name: 'Thorchay', province: 'Gilgit-Baltistan', parentRegion: 'Roundu', country: 'Pakistan', lat: 35.636, lng: 75.012, tzOffset: 5, defaultMethod: 'Karachi' },
];

// ============================================================
// 6. AZAD KASHMIR — 10 Districts (A to Z)
// ============================================================
export const AJK_DISTRICTS: CityLocation[] = [
  { id: 'bagh', name: 'Bagh', province: 'Azad Kashmir', country: 'Pakistan', lat: 33.9803, lng: 73.7747, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'bhimber', name: 'Bhimber', province: 'Azad Kashmir', country: 'Pakistan', lat: 32.9746, lng: 74.0784, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'hattian-bala', name: 'Hattian Bala', province: 'Azad Kashmir', country: 'Pakistan', lat: 34.1691, lng: 73.7432, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'haveli', name: 'Haveli', province: 'Azad Kashmir', country: 'Pakistan', lat: 33.8903, lng: 74.0956, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'kotli', name: 'Kotli', province: 'Azad Kashmir', country: 'Pakistan', lat: 33.5184, lng: 73.9022, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'mirpur-ajk', name: 'Mirpur', province: 'Azad Kashmir', country: 'Pakistan', lat: 33.1478, lng: 73.7518, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'muzaffarabad', name: 'Muzaffarabad', province: 'Azad Kashmir', country: 'Pakistan', lat: 34.37, lng: 73.4711, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'neelum', name: 'Neelum', province: 'Azad Kashmir', country: 'Pakistan', lat: 34.5882, lng: 73.9073, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'poonch-rawalakot', name: 'Poonch (Rawalakot)', province: 'Azad Kashmir', country: 'Pakistan', lat: 33.8578, lng: 73.7604, tzOffset: 5, defaultMethod: 'Karachi' },
  { id: 'sudhnoti', name: 'Sudhnoti', province: 'Azad Kashmir', country: 'Pakistan', lat: 33.7145, lng: 73.6869, tzOffset: 5, defaultMethod: 'Karachi' },
];

// ============================================================
// 7. ISLAMABAD — ICT
// ============================================================
export const ISLAMABAD_LOCATION: CityLocation = {
  id: 'islamabad',
  name: 'Islamabad',
  province: 'Islamabad',
  country: 'Pakistan',
  lat: 33.6844,
  lng: 73.0479,
  tzOffset: 5,
  defaultMethod: 'Karachi',
};

// Complete unified list of ALL selectable locations (including Roundu villages)
export const CITIES_LIST: CityLocation[] = [
  ...PUNJAB_DISTRICTS,
  ...SINDH_DISTRICTS,
  ...KP_DISTRICTS,
  ...BALOCHISTAN_DISTRICTS,
  ...GB_PLACES,
  ...ROUNDU_PLACES,
  ...AJK_DISTRICTS,
  ISLAMABAD_LOCATION,
];

// Legacy ID mapping so previously saved locations seamlessly hydrate to the updated entries
const LEGACY_ID_MAP: Record<string, string> = {
  karachi: 'karachi-south',
  nawabshah: 'shaheed-benazirabad',
  'mingora-swat': 'swat',
  turbat: 'kech-turbat',
  'dera-murad-jamali': 'nasirabad',
  chilas: 'chilas-diamer',
  khaplu: 'khaplu-ghanche',
  rawalakot: 'poonch-rawalakot',
};

export function findCityById(id: string | undefined): CityLocation | undefined {
  if (!id) return undefined;
  const direct = CITIES_LIST.find((c) => c.id === id);
  if (direct) return direct;
  const mappedId = LEGACY_ID_MAP[id];
  return mappedId ? CITIES_LIST.find((c) => c.id === mappedId) : undefined;
}

export function getProvinceLocations(province: PakistanProvince): CityLocation[] {
  switch (province) {
    case 'Punjab':
      return PUNJAB_DISTRICTS;
    case 'Sindh':
      return SINDH_DISTRICTS;
    case 'Khyber Pakhtunkhwa':
      return KP_DISTRICTS;
    case 'Balochistan':
      return BALOCHISTAN_DISTRICTS;
    case 'Gilgit-Baltistan':
      return GB_PLACES;
    case 'Azad Kashmir':
      return AJK_DISTRICTS;
    case 'Islamabad':
      return [ISLAMABAD_LOCATION];
  }
}

export function getCitySubtitle(city: CityLocation): string {
  if (city.parentRegion && city.province) {
    return `${city.parentRegion}, ${city.province}`;
  }
  if (city.province) {
    return `${city.province}, ${city.country}`;
  }
  return city.country;
}

export function getHomeLocationLabel(city: CityLocation): string {
  if (city.parentRegion) {
    return `${city.name}, ${city.parentRegion}`;
  }
  if (city.province && city.province.toLowerCase() !== city.name.toLowerCase()) {
    return `${city.name}, ${city.province}`;
  }
  return `${city.name}, ${city.country}`;
}

export function matchesLocationQuery(city: CityLocation, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  if (city.name.toLowerCase().includes(q)) return true;
  if (city.parentRegion?.toLowerCase().includes(q)) return true;
  if (city.province?.toLowerCase().includes(q)) return true;
  if (city.country.toLowerCase().includes(q)) return true;
  return false;
}
