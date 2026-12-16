// Fictional restaurants and realistic example prices in EGP for the course demo.
const rows=[
['Koshary Corner','Egyptian',4.8,'20-30',12,50,'Smouha','egyptian',[['Classic Koshary',65],['Spicy Koshary',75],['Rice Pudding',35]]],
['Pasta Piazza','Italian',4.6,'30-40',20,80,'Stanley','italian',[['Margherita Pizza',145],['Penne Alfredo',135],['Spaghetti Bolognese',155]]],
['Burger Yard','American',4.5,'25-35',15,70,'Sidi Gaber','american',[['Classic Beef Burger',110],['Double Cheeseburger',165],['Loaded Fries',65]]],
['Tandoor House','Indian',4.7,'35-45',22,90,'Miami','indian',[['Butter Chicken',180],['Chicken Biryani',155],['Garlic Naan',35]]],
['Taco Loco','Mexican',4.4,'25-35',15,60,'Gleem','mexican',[['Beef Tacos',120],['Chicken Burrito',145],['Nachos',75]]],
['Tagine Palace','Moroccan',4.6,'35-50',25,100,'Mansheya','moroccan',[['Chicken Tagine',170],['Lamb Couscous',210],['Harira Soup',65]]],
['Wok Express','Chinese',4.3,'30-40',18,75,'Smouha','chinese',[['Chicken Chow Mein',135],['Vegetable Fried Rice',95],['Spring Rolls',60]]],
['Sweet Spot','Desserts',4.9,'15-25',10,40,'Stanley','desserts',[['Chocolate Brownie',75],['Lotus Cheesecake',110],['Berry Waffle',95]]],
['Levant Grill','Lebanese',4.7,'25-40',18,80,'Roushdy','lebanese',[['Chicken Shawarma',95],['Mixed Grill',240],['Hummus',50]]],
['Sea Breeze','Seafood',4.5,'35-50',25,120,'Bahary','seafood',[['Grilled Fish',220],['Shrimp Rice',190],['Calamari Rings',150]]],
['Green Bowl','Healthy',4.6,'20-30',15,70,'Kafr Abdo','healthy',[['Chicken Salad',125],['Falafel Bowl',95],['Greek Salad',85]]],
['Breakfast Club','Breakfast',4.4,'15-25',12,45,'Sporting','breakfast',[['Ful and Falafel',55],['Egg Sandwich',60],['Pancakes',95]]]
];
module.exports=rows.map(([name,cuisine,rating,time,fee,min,area,slug,dishes])=>({name,cuisine,rating,time,fee,min,area,cover:`/images/food/${slug}.svg`,menu:dishes.map(([name,price])=>({name,price,thumb:`/images/food/${slug}.svg`}))}));
