/* shop/products.js - the catalog. One block per card design.
   To add a design: copy a block, give it a new id, name and image (put the picture in shop/assets/).
   To hide a design: delete its block. The price is the same for every design (set in the database). */
const PRODUCTS=[
  {id:'d1',name:'Design 1',desc:'Short description of this design.',image:'/shop/assets/card-1.webp'},
  {id:'d2',name:'Design 2',desc:'Short description of this design.',image:'/shop/assets/card-2.webp'},
  {id:'d3',name:'Design 3',desc:'Short description of this design.',image:'/shop/assets/card-3.webp'},
  {id:'d4',name:'Design 4',desc:'Short description of this design.',image:'/shop/assets/card-4.webp'},
  {id:'d5',name:'Design 5',desc:'Short description of this design.',image:'/shop/assets/card-5.webp'},
  {id:'d6',name:'Design 6',desc:'Short description of this design.',image:'/shop/assets/card-6.webp'}
];
/* The "Customized card" tile (minimum number of cards is set in the database). */
const CUSTOM={name:'Customized card',desc:'Your own design printed on your cards. Upload your artwork at checkout.',image:'/shop/assets/custom.webp'};
