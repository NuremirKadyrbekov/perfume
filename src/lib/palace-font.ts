import localFont from 'next/font/local';
export const palaceFont = localFont({
 src: [
  {path:'../../node_modules/@fontsource/poppins/files/poppins-latin-100-normal.woff2',weight:'100',style:'normal'},
  {path:'../../node_modules/@fontsource/poppins/files/poppins-latin-300-normal.woff2',weight:'300',style:'normal'},
  {path:'../../node_modules/@fontsource/poppins/files/poppins-latin-400-normal.woff2',weight:'400',style:'normal'},
  {path:'../../node_modules/@fontsource/poppins/files/poppins-latin-500-normal.woff2',weight:'500',style:'normal'},
  {path:'../../node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2',weight:'700',style:'normal'}
 ],
 display:'swap',variable:'--palace-font',fallback:['Arial','sans-serif']
});
