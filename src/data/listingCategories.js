export const listingCategories = [
  {
    primary: 'Handmade Crafts',
    subcategories: ['Handwoven Bags', 'Lokta Paper Goods', 'Felt Crafts', 'Handmade Accessories', 'Decorative Crafts'],
  },
  {
    primary: 'Traditional Clothing',
    subcategories: ['Dhaka Wear', 'Pashmina Scarves', 'Shawls', 'Traditional Accessories', 'Cultural Wear'],
  },
  {
    primary: 'Jewelry',
    subcategories: ['Beaded Jewelry', 'Brass Jewelry', 'Silver Jewelry', 'Necklaces', 'Earrings'],
  },
  {
    primary: 'Local Food',
    subcategories: ['Tea', 'Spices', 'Honey', 'Snacks', 'Pantry Goods'],
  },
  {
    primary: 'Home Decor',
    subcategories: ['Pottery', 'Textile Decor', 'Wall Decor', 'Tableware', 'Decorative Objects'],
  },
  {
    primary: 'Organic Products',
    subcategories: ['Organic Food', 'Herbal Products', 'Natural Pantry', 'Farm Products', 'Wellness Goods'],
  },
  {
    primary: 'Art & Paintings',
    subcategories: ['Mithila Art', 'Thangka Art', 'Folk Art', 'Canvas Paintings', 'Traditional Artwork'],
  },
  {
    primary: 'Bamboo & Wood Products',
    subcategories: ['Bamboo Baskets', 'Wooden Masks', 'Carved Decor', 'Kitchenware', 'Storage Products'],
  },
]

export const getPrimaryCategoryNames = () => listingCategories.map((category) => category.primary)

export const getSubcategoriesForPrimary = (primary) => (
  listingCategories.find((category) => category.primary === primary)?.subcategories || []
)

export const isValidListingCategory = (primary, subcategory) => (
  getSubcategoriesForPrimary(primary).includes(subcategory)
)
