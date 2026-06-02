const formAdmin = {
    nameEl : document.getElementById("item-name"),
    categoryEl : document.getElementById("admin-item-category"),
    priceEl : document.getElementById("item-price"),
    imageData : null,
    descriptionEl : document.getElementById("item-description")
};

// Initialize productStorage from localStorage or with default values
let productStorage = JSON.parse(localStorage.getItem('honeyShopProducts')) || {
    "Forest Honeys": [],
    "Blossom Honeys": [],
    "Herb Honeys": []
};

let activeCategory = "Forest Honeys";
const addbtn = document.querySelector('#btn-add');
const initBtn = document.querySelector('#btn-init');


document.addEventListener('DOMContentLoaded', function(){
    addbtn.addEventListener("click", createCardProduct);
    initBtn.addEventListener("click", clearForm);
    // Load and display products for the default category
    showProductsForCategory(activeCategory);
    //load and display products from cart storage
    showAllSelectedProduct(cartStorage);
    
    updateCartItem();
});

function createCardProduct(){
    const itemName = formAdmin.nameEl.value.trim();
    const category = formAdmin.categoryEl.value;
    const price = parseFloat(formAdmin.priceEl.value);
    const srcImg = formAdmin.imageData;
    const description = formAdmin.descriptionEl.value.trim();

    // Validate form data
    if (!itemName || !price || !srcImg || !description) {
        alert('Please fill in all fields and select an image');
        return;
    }
    const newProduct = {
        id: Date.now(), 
        name: itemName,
        category: category,
        price: price,
        image: srcImg,
        description: description
    };
    productStorage[category].push(newProduct);
    saveProductsToStorage();
    
    clearForm();

    // Show products for the category that was just added to
    activeCategory = category;
    showProductsForCategory(activeCategory);     
    console.log(`Added ${itemName} to ${category}`);
}

function saveProductsToStorage() {
    localStorage.setItem('honeyShopProducts', JSON.stringify(productStorage));
}

function showProductsForCategory(category) {
    const cardGrid = document.querySelector('.add-container .card-grid');
    cardGrid.innerHTML = '';
    // Get all products for this category
    const productsInCategory = productStorage[category];
    if (productsInCategory.length === 0) {
        updateSummary(0, 0);
        return;
    }
    // Create cards for each product in this category
    let totalPrice = 0;
    for(product of productsInCategory){
        const productCard = createSingleProductCard(product);
        cardGrid.appendChild(productCard);
        totalPrice += product.price;
    }
    updateSummary(productsInCategory.length, totalPrice,category);
}
function updateSummary(itemCount, totalPrice,category) {
    document.getElementById('item-result-count').textContent = itemCount;
    document.getElementById('total-price').textContent = totalPrice.toFixed(2) + ' DA';
    
    const noItemsMessage = document.getElementById('no-items-message');
    if (itemCount === 0) {
        noItemsMessage.textContent = `Please fill the form to add an Item.`;
    } else {
        noItemsMessage.textContent = `Showing: ${category}`;
    }
}

function createSingleProductCard(product) {
    const productCardEl = document.createElement('div');
    productCardEl.className = "product-card";
   
    const productImage = createProductImage(product.image);
    const productInfo = createInfoProduct(product.name, product.category, product.price, product.description);
    const removeButton = createRemoveButton(product.id, product.category);

    productCardEl.append(productImage,productInfo,removeButton);
    return productCardEl;
}

function createProductImage(src){
    const imgEl = document.createElement('img');
    imgEl.src = src;
    imgEl.alt = "product image";
    imgEl.className = 'product-img';

    return imgEl;
}

function createInfoProduct(itemName, category, price, description){
    const cardInfoEl = document.createElement('div');
    cardInfoEl.className ="card-info";
    cardInfoEl.innerHTML = `
        <span id="product-category">${category}</span>
        <h3 id="product-title">${itemName}</h3>
        <h3 id="product-price">${price} DA</h3>
        <p id="product-description">${description}</p>
    `;
    return cardInfoEl;
}

function createRemoveButton(productId, category) {
    const containerbtn = document.createElement('div');
    const removeBtn = document.createElement("button");
    removeBtn.className = 'remove-cart-btn';
    containerbtn.className = 'button-container';
    removeBtn.innerHTML = `<i class="fa-solid fa-trash"></i> Remove`;
    containerbtn.appendChild(removeBtn);
    

    removeBtn.addEventListener('click', function() {
        removeProduct(productId, category);
    });
    
    return containerbtn;
}

function removeProduct(productId, category) {
    // Find and remove the product from storage
    productStorage[category] = productStorage[category].filter(function(product) {
        return product.id !== productId;//true = garder, false = exclure
    });
    saveProductsToStorage();
    
    // Refresh the display
    showProductsForCategory(activeCategory);
    
    console.log(`Removed product ${productId} from ${category}`);
}

function clearForm() {
    formAdmin.nameEl.value = '';
    formAdmin.priceEl.value = '';
    formAdmin.descriptionEl.value = '';
    formAdmin.imageData = null;
    // Clear image preview
    const imgView = document.getElementById('img-view');
    imgView.innerHTML = `
        <i id="upload-icon" class="fa-solid fa-cloud-arrow-down"></i>
        <p>Choose an image file <br>or drag it here</p>
    `;
    imgView.classList.remove('has-image');
}


/********* Display items for every category (Admin Mode | dropdown list) *********/
const dropdownSelected  = document.querySelector('.dropdown-selected');
const selectedText = document.querySelector('#selectedText');
const optionMenu = document.querySelector('.dropdown-options');
const options = document.querySelectorAll('.dropdown-option');
const arrow = document.querySelector('.dropdown-arrow');

dropdownSelected.addEventListener("click",()=>{
    optionMenu.classList.toggle("active");
    arrow.classList.toggle('rotated');
});

options.forEach(option=>{
    option.addEventListener("click",()=>{
        let selectedOption = option.querySelector(".option-category").innerText;
        selectedText.innerText = selectedOption;
        optionMenu.classList.remove("active");
        showProductsForCategory(selectedOption);
    })
});


// Handle file input change
const dropArea = document.getElementById('drop-area');
const imgView = document.getElementById('img-view');
const inputImg = document.getElementById('input-img');

inputImg.addEventListener('change', handleImageUpload);

// Handle drag and drop
dropArea.addEventListener('dragover', (e) => {
    e.preventDefault();
});

dropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        displayImage(files[0]);
    }
});

function handleImageUpload(e) {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) {
        displayImage(uploadedFile);
    }
}

function displayImage(uploadedFile) {
    const reader = new FileReader();
    reader.onload = function(e) {
        imgView.innerHTML = `<img src="${e.target.result}" alt="Uploaded image">`;
        imgView.classList.add('has-image');
        formAdmin.imageData = e.target.result;
    };
    reader.readAsDataURL(uploadedFile);
}

// SEARCH MODE
const formUser = {
    KeywordEl : document.getElementById("item-keyword"),
    categoryEl : document.getElementById("user-item-category"),
    minPriceEl : document.getElementById("min-item-price"),
    maxPriceEl : document.getElementById("max-item-price"),
};

const searchBtn = document.getElementById('btn-search');
const initSearchBtn = document.getElementById('btn-init-search');


document.addEventListener('DOMContentLoaded', function(){
    searchBtn.addEventListener("click",performSearch);
    initSearchBtn.addEventListener("click", clearSearchForm);    
});

/********* Filter products ********/
function performSearch(){
    const keyword = formUser.KeywordEl.value.toLowerCase().trim();
    const selectedCategory = formUser.categoryEl.value;
    const minPrice = parseFloat(formUser.minPriceEl.value);
    const maxPrice = parseFloat(formUser.maxPriceEl.value);
    
    let allProducts = [];
    allProducts = productStorage[selectedCategory];
    
    // Apply filters
    const filteredProducts = allProducts.filter(function(product) {
        const keywordMatch = !keyword || //If no keyword was provided, automatically passes (returns true)
            product.name.toLowerCase().includes(keyword) || 
            product.description.toLowerCase().includes(keyword);
       
        const priceMatch =!minPrice || !maxPrice ||  product.price >= minPrice && product.price <= maxPrice;
        
        return keywordMatch && priceMatch;//If both are true return true (keep the product)If either is false return false
    });

    displaySearchResults(filteredProducts);

}

const searchResultGrid = document.querySelector('.search-result .card-grid');
const resultCountEl = document.querySelector('#result-count-search');

function displaySearchResults(products) {
    resultCountEl.innerHTML = '';
    searchResultGrid.innerHTML ='';
    // Update result count
    resultCountEl.innerHTML = `${products.length} product(s)`;
    
    if (products.length === 0) {
        resultCountEl.innerHTML = 'No products found matching your criteria.';
        searchResultGrid.innerHTML ='';
        return;
    }
    
    // Create cards for each product
    products.forEach(product => {
        const productCard = createSearchProductCard(product);
        searchResultGrid.appendChild(productCard);
    });
}

function createSearchProductCard(product) {
    const productCardEl = document.createElement('div');
    productCardEl.className = "product-card";
   
    const productImage = createProductImage(product.image);
    const productInfo = createInfoProduct(product.name, product.category, product.price, product.description);
    const addToCartButton = createAddToCartButton(product);

    productCardEl.appendChild(productImage);
    productCardEl.appendChild(productInfo);
    productCardEl.appendChild(addToCartButton);
    
    return productCardEl;
}

function createAddToCartButton(product) {
    const containerBtn = document.createElement("div");
    const addBtn = document.createElement("button");
    addBtn.className = 'add-cart-btn';
    containerBtn.className = 'button-container';
    addBtn.innerHTML = `<i class="fa-solid fa-cart-shopping"></i> Add to Cart`;
    containerBtn.appendChild(addBtn);
    addBtn.addEventListener('click', function() {
        addToCart(product);
    });
    
    return containerBtn;
}

/************ Shopping cart **********/
const cartIcon = document.querySelector("#cart-icon");
const cart = document.querySelector(".cart");
const cartClose = document.querySelector("#cart-close");

cartIcon.addEventListener('click', function(){
    cart.classList.add("active");
});
cartClose.addEventListener('click', function(){
    cart.classList.remove("active");
});

const cartContent = document.querySelector(".cart-content");
let cartStorage = JSON.parse(localStorage.getItem('cartStorage')) || [];

function addToCart(product){
    const selectedProduct = {
        id: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity:1
    }
    console.log('cartStorage avant modification:', cartStorage);
   
    const existingProductIndex = cartStorage.findIndex(item => item.id === selectedProduct.id);
    if(existingProductIndex > -1){
        alert("this product is already in the cart");
        // Augmenter la quantité si le produit existe
        // cartStorage[existingProductIndex].quantity += 1;
    } else {
        // Ajouter le nouveau produit
        cartStorage.push(selectedProduct);
        displaySelectedProduct(selectedProduct);
        updateCartItem();
    }
    localStorage.setItem('cartStorage',JSON.stringify(cartStorage)); 
    console.log('cartStorage aprés modification:', cartStorage);
}

function displaySelectedProduct(selectedProduct){
    const cartBox = document.createElement("div");
    cartBox.classList.add("cart-box");
    cartBox.innerHTML = `
        <img src="${selectedProduct.image}" alt="image" class="cart-img">
        <div class="cart-detail">
            <h2 class="cart-product-title">${selectedProduct.name}</h2>
            <span class="cart-price">${selectedProduct.price}</span>
            <div class="cart-quantity">
                <button class="decrement">-</button>
                <span class="quantity-value">${selectedProduct.quantity}</span>
                <button class="increment">+</button>
            </div>
        </div>
        <i class="fa-solid fa-trash cart-remove"></i>
    `;
    cartContent.appendChild(cartBox);
    updateCartTotal();
   
    //Remove product from cart (preview and storage)  
    cartBox.querySelector(".cart-remove").addEventListener("click",function(){
        cartStorage = cartStorage.filter(function(item) {
            return item.id !== selectedProduct.id;//true = garder, false = exclure
        });
        localStorage.setItem('cartStorage',JSON.stringify(cartStorage));
        //rafraichir l'affichage
        cartBox.innerHTML = '';
        updateCartTotal();
        updateCartItem();     
    });
    
    const incrementBtn = cartBox.querySelector('.increment');
    const quantityValue = cartBox.querySelector('.quantity-value');
    incrementBtn.addEventListener('click', (e)=>{
        e.preventDefault();
        
        const productIndex = cartStorage.findIndex(item => item.id === selectedProduct.id);
        if (productIndex > -1) {
            cartStorage[productIndex].quantity += 1;
            quantityValue.textContent = cartStorage[productIndex].quantity;
            localStorage.setItem('cartStorage', JSON.stringify(cartStorage));
            updateCartTotal();
        }
        else{
            console.log("The product doesn't exist in the cartStorage");
        }
    });

    const decrementBtn = cartBox.querySelector('.decrement');
    decrementBtn.addEventListener('click', (e) => {
        e.preventDefault();
        
        const productIndex = cartStorage.findIndex(item => item.id === selectedProduct.id);
        if (productIndex > -1 && cartStorage[productIndex].quantity > 1) {
            cartStorage[productIndex].quantity -= 1;
            quantityValue.textContent = cartStorage[productIndex].quantity;
            localStorage.setItem('cartStorage', JSON.stringify(cartStorage));
            updateCartTotal();
        }else{
            console.log("The product doesn't exist in the cartStorage");
        }
    });
}

function updateCartTotal() {
    const total = cartStorage.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.querySelector('.total-price').textContent = total.toFixed(2) + ' DA';
}

function updateCartItem(){
    const cartItemCount = document.querySelector('.cart-item-count');
    nbrItem = cartStorage.length;
    cartItemCount.innerHTML=`${nbrItem}`;
}

function showAllSelectedProduct(cartStorage){
    for(product of cartStorage){
        displaySelectedProduct(product);
    }
    updateCartTotal();
}

function clearSearchForm() {
    formUser.KeywordEl.value = '';
    formUser.categoryEl.value = '';
    formUser.minPriceEl.value = '';
    formUser.maxPriceEl.value = '';
    //update the search result
    resultCountEl.innerHTML = ` 0 product(s)`;
    //clear the preview
    searchResultGrid.innerHTML ='';
}


/************switching mode **************/

document.addEventListener('DOMContentLoaded', function(){
    const addButton = document.querySelector('.cta-add');
    const searchButton = document.querySelector('.cta-search');
    
    if (addButton) {
        addButton.addEventListener('click', () => toggleMode('add'));
    }
    
    if (searchButton) {
        searchButton.addEventListener('click', () => toggleMode('search'));
    }
    
    toggleMode('add');
});
function toggleMode(mode) {
    const addContainer = document.querySelector('.add-container');
    const searchContainer = document.querySelector('.search-container');
    
    if (mode === 'add') {
        addContainer.style.display = 'flex';
        searchContainer.style.display = 'none';
    } else if (mode === 'search') {
        addContainer.style.display = 'none';
        searchContainer.style.display = 'flex';
    }
}