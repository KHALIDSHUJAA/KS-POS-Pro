const fs = require('fs');

try {
  let css = fs.readFileSync('src/index.css', 'utf8');
  css = `@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap');\n` + css.replace(/@import url[^;]+;/, '');
  fs.writeFileSync('src/index.css', css);

  let pm = fs.readFileSync('src/pages/POS/PaymentModal.jsx', 'utf8').split('\n');
  pm.splice(259, 196); 
  fs.writeFileSync('src/pages/POS/PaymentModal.jsx', pm.join('\n'));

  let main = fs.readFileSync('electron/main.js', 'utf8');
  main = main.replace("require('./database/handlers/users')", "// require('./database/handlers/users') // Duplicate handler fix");
  fs.writeFileSync('electron/main.js', main);

  let cust = fs.readFileSync('src/pages/Customers/Customers.jsx', 'utf8');
  cust = cust.replace(/credit_limit:\\s*'0',\\s*credit_limit:/g, 'credit_limit:');
  fs.writeFileSync('src/pages/Customers/Customers.jsx', cust);

  console.log('Fixed');
} catch (e) {
  console.log(e);
}
