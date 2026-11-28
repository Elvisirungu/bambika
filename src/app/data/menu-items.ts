export type MenuCategory = 'all' | 'grills' | 'swahili' | 'drinks';

export interface SignatureDish {
  id: string;
  name: string;
  description: string;
  price: string;
  category: MenuCategory;
  image: string;
  tags: DishTag[];
  rating: number;
  reviewCount: number;
  isPopular: boolean;
}

export type DishTag = 'vegetarian' | 'vegan' | 'gluten-free' | 'spicy' | 'halal' | 'chef-special' | 'serves-2';

export const MENU_ITEMS: readonly SignatureDish[] = [
  {
    id: 'nyama-choma-platter',
    name: 'Nyama Choma Platter',
    description: 'Succulent grilled goat ribs, kachumbari salad, ugali & signature chili sauce',
    price: 'KES 2,850',
    category: 'grills',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=450&fit=crop',
    tags: ['halal', 'chef-special', 'serves-2'],
    rating: 4.9,
    reviewCount: 234,
    isPopular: true
  },
  {
    id: 'mishkaki-skewers',
    name: 'Mishkaki Beef Skewers',
    description: 'Marinated beef cubes grilled over charcoal, served with coconut rice & tamarind glaze',
    price: 'KES 1,950',
    category: 'grills',
    image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600&h=450&fit=crop',
    tags: ['halal', 'spicy', 'gluten-free'],
    rating: 4.8,
    reviewCount: 189,
    isPopular: true
  },
  {
    id: 'swahili-fish-curry',
    name: 'Swahili Fish Curry',
    description: 'Fresh catch simmered in coconut-curry broth with turmeric, served with pilau rice',
    price: 'KES 2,450',
    category: 'swahili',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&h=450&fit=crop',
    tags: ['halal', 'gluten-free', 'chef-special'],
    rating: 4.9,
    reviewCount: 156,
    isPopular: true
  },
  {
    id: 'biryani-nyama',
    name: 'Biryani Ya Nyama',
    description: 'Fragrant basmati rice layered with spiced beef, raisins & fried onions',
    price: 'KES 2,200',
    category: 'swahili',
    image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600&h=450&fit=crop',
    tags: ['halal', 'serves-2'],
    rating: 4.7,
    reviewCount: 142,
    isPopular: false
  },
  {
    id: 'maharagwe-ya-nazi',
    name: 'Maharagwe Ya Nazi',
    description: 'Creamy coconut kidney beans with aromatic spices, served with chapati & kachumbari',
    price: 'KES 1,450',
    category: 'swahili',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=450&fit=crop',
    tags: ['vegetarian', 'vegan', 'halal'],
    rating: 4.8,
    reviewCount: 98,
    isPopular: false
  },
  {
    id: 'dawa-cocktail',
    name: 'Dawa Cocktail',
    description: 'Kenya\'s signature vodka-honey-lime drink with ginger & brown sugar rim',
    price: 'KES 850',
    category: 'drinks',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&h=450&fit=crop',
    tags: ['chef-special'],
    rating: 4.9,
    reviewCount: 312,
    isPopular: true
  }
];
