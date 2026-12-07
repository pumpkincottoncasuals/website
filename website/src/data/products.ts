import { Coupon } from '@/types';

export const AVAILABLE_COUPONS: Coupon[] = [
  {
    code: 'FIRSTPUMPKIN',
    discountType: 'percentage',
    discountValue: 15,
    minOrderValue: 499,
    description: 'Get 15% OFF on your first purchase above ₹499',
  },
  {
    code: 'COTTON10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 799,
    description: 'Extra 10% OFF on all pure cotton collections',
  },
  {
    code: 'FLAT100',
    discountType: 'fixed',
    discountValue: 100,
    minOrderValue: 999,
    description: 'Flat ₹100 instant discount on orders above ₹999',
  },
];

export const CATEGORIES_LIST = [
  {
    id: 'girls',
    name: 'Girls Fashion',
    count: '340+ Items',
    image: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=300&auto=format&fit=crop&q=80',
    subcategories: ['Frocks & Dresses', 'Casual Sets', 'Tops & Tees', 'Skirts & Shorts', 'Ethnic Wear', 'Sleepwear'],
  },
  {
    id: 'boys',
    name: 'Boys Casuals',
    count: '280+ Items',
    image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=300&auto=format&fit=crop&q=80',
    subcategories: ['T-Shirts & Polos', 'Casual Shirts', 'Shorts & Bermudas', 'Denim & Pants', 'Nightwear', 'Ethnic Kurta Sets'],
  },
  {
    id: 'baby',
    name: 'Baby & Infants',
    count: '190+ Items',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=300&auto=format&fit=crop&q=80',
    subcategories: ['Rompers & Bodysuits', 'Jhablas & Nappies', 'Muslin Swaddles', 'Sleepsuits', 'Cap & Mitten Sets'],
  },
  {
    id: 'organic',
    name: 'Organic Cotton',
    count: '110+ Items',
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=300&auto=format&fit=crop&q=80',
    subcategories: ['Chemical-Free Basics', 'GOTS Certified Sets', 'Natural Dyed Muslin', 'Undershirts & Panties'],
  },
  {
    id: 'festive',
    name: 'Boutique & Festive',
    count: '85+ Items',
    image: 'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?w=300&auto=format&fit=crop&q=80',
    subcategories: ['Cotton Slub Kurta Sets', 'Embroidered Peplum Sets', 'Dhoti Kurta', 'Floral Lehengas'],
  },
  {
    id: 'nightwear',
    name: 'Cotton Nightwear',
    count: '75+ Items',
    image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=300&auto=format&fit=crop&q=80',
    subcategories: ['Double Gauze Muslin', 'Printed Pajama Sets', 'Full Sleeve Sleepers'],
  },
];
