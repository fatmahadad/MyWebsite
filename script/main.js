const delet = document.querySelector(".delete");

const cart  = document.querySelector(".cart");

const shodow  = document.querySelector(".shodow");

const cartIcon  = document.querySelector(".cartIcon");

const numberOfProduct  = document.querySelector(".numberOfProduct");


numberOfProduct.innerHTML = cart.children.length -1;

let arr = []

if (localStorage.getItem("products") != null){
    let array=JSON.parse(localStorage.getItem("products"))
    arr=array.map((el)=>{
        return el;
    })
    additem(arr);
}


function additem(arr){
    arr.map((product)=>{
        cart.innerHTML+= `
                <div class="card"> 
                <div class="img">
                    <img src=${product.img} alt="">
                </div>
                <div class="text">
                    <p class="name">${product.name}</p>
                    <p>
                        <s>$${product.price1}</s>
                        <span>$${product.price1}</span>
                    </p>
                    <div class="icons">
                        <div class="stars">
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                        </div>
                        <i class="fa-solid fa-trash"></i>
                    </div>
                </div>
            </div>
        `
    })
    numberOfProduct.innerHTML = cart.children.length -1;
}






delet.onclick=()=>{
    cart.classList.remove("open");
    cart.classList.add("close");
    shodow.style.left="-1700px";0
}
cartIcon.onclick=()=>{
    cart.classList.add("open");
    cart.classList.remove("close");
    shodow.style.left="0";
}




function getProducts(id){
    let card    = document.getElementById(id);
    let img     = card.children[0].children[0].src
    let name    = card.children[1].children[0].innerHTML ;
    let price1  = card.children[1].children[1].children[0].innerHTML ;
    let price2  = card.children[1].children[1].children[1].innerHTML ;
    let product={
        img,
        name,
        price1,
        price2,
    }
    arr.push(product)
    localStorage.setItem("products",JSON.stringify(arr))
    additem(arr)
}