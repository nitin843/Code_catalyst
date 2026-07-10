export const products = [
  { id: 'p1', name: 'Handmade Dhaka Topi', price: 1450, image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/A_Typical_Nepali_Dhaka_Topi_laid_on_a_level_surface.jpg/960px-A_Typical_Nepali_Dhaka_Topi_laid_on_a_level_surface.jpg' },
  { id: 'p2', name: 'Lokta Paper Notebook', price: 620, image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Handmade_wildcrafted_lokta_paper_packaging.png/960px-Handmade_wildcrafted_lokta_paper_packaging.png' },
  { id: 'p3', name: 'Nepali Tea Pack', price: 890, image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/54/Loose_leaf_darjeeling_tea_twinings.jpg/960px-Loose_leaf_darjeeling_tea_twinings.jpg' },
  { id: 'p4', name: 'Mithila Art Painting', price: 3200, image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Colorful_Madhubani_painting.jpg/960px-Colorful_Madhubani_painting.jpg' },
  { id: 'p5', name: 'Handmade Beaded Necklace', price: 1250, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Hand%20made%20necklace%20with%20beads.jpg?width=900' },
  { id: 'p6', name: 'Bamboo Basket', price: 980, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/A%20bamboo%20basket%20image%204.JPG?width=900' },
  { id: 'p7', name: 'Traditional Shawl', price: 2650, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Traditional%20handwoven%20Sindhi%20Lungi%20shawl1.jpg?width=900' },
  { id: 'p8', name: 'Organic Honey', price: 780, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Honey%20%28Italian-miele%29%20in%20a%20jar.jpg?width=900' },
  { id: 'p9', name: 'Clay Pottery Set', price: 1850, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Clay%20pottery.jpeg?width=900' },
  { id: 'p10', name: 'Pashmina Scarf', price: 4200, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pashmina09.jpg?width=900' },
  { id: 'p11', name: 'Wooden Carved Mask', price: 2400, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Nepalese%20Typical%20Rai%20man%20and%20women%20mask%20Hand%20carved%20Wooden%20Mask%20laughing%20ritual%20Tribal%20Vintage%20wood%20Art.jpg?width=900' },
  { id: 'p12', name: 'Local Spice Box', price: 1150, image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Tole%20Spice%20Box.jpg?width=900' },
]

export const findProduct = (id: string) => products.find((product) => product.id === id)
