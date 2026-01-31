let products = [];
let filteredData = [];
let currentPage = 1;
let rowsPerPage = 10;
let sortType = { key: '', asc: true };

// 1. Hàm getall của dashboard
async function getAll() {
    try {
        const response = await fetch('https://api.escuelajs.co/api/v1/products');
        const data = await response.json();
        
        // Làm sạch URL ảnh ngay khi nhận dữ liệu
        products = data.map(item => ({
            ...item,
            images: item.images.map(img => {
                // Xóa bỏ các ký tự dư thừa như [ ] " nếu có
                return img.replace(/[\[\]"]/g, "");
            })
        }));
        
        filteredData = [...products]; 
        renderTable();
    } catch (error) {
        console.error("Lỗi khi gọi API:", error);
    }
}

// 2. Hàm render dữ liệu ra bảng
function renderTable() {
    const tbody = document.getElementById('productBody');
    tbody.innerHTML = "";

    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const pageData = filteredData.slice(start, end);

    pageData.forEach(item => {
        // Hiển thị toàn bộ hình ảnh trong mảng images
        const imagesHtml = item.images
            .map(img => `<img src="${img}" onerror="this.src='https://placehold.co/50?text=No+Img'">`)
            .join('');

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.id}</td>
            <td><div class="img-container">${imagesHtml}</div></td>
            <td><b>${item.title}</b></td>
            <td>${item.price.toLocaleString()} $</td>
            <td class="desc-column">
                <em>Rê chuột xem mô tả...</em>
                <span>${item.description}</span>
            </td>
        `;
        tbody.appendChild(tr);
    });

    renderPagination();
}

// 3. Tìm kiếm theo title (onChange)
document.getElementById('searchInput').addEventListener('input', function(e) {
    const keyword = e.target.value.toLowerCase();
    filteredData = products.filter(item => item.title.toLowerCase().includes(keyword));
    currentPage = 1; 
    renderTable();
});

// 4. Sắp xếp tăng/giảm
function sortData(key) {
    if (sortType.key === key) {
        sortType.asc = !sortType.asc;
    } else {
        sortType.key = key;
        sortType.asc = true;
    }

    filteredData.sort((a, b) => {
        let valA = a[key];
        let valB = b[key];
        if (typeof valA === 'string') {
            return sortType.asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return sortType.asc ? valA - valB : valB - valA;
    });
    renderTable();
}

// 5. Thay đổi số lượng dòng mỗi trang
document.getElementById('pageSize').addEventListener('change', function(e) {
    rowsPerPage = parseInt(e.target.value);
    currentPage = 1;
    renderTable();
});

// 6. Xử lý nút phân trang
function renderPagination() {
    const pageCount = Math.ceil(filteredData.length / rowsPerPage);
    const container = document.getElementById('pagination');
    container.innerHTML = "";

    if (pageCount <= 1) return;

    for (let i = 1; i <= pageCount; i++) {
        const btn = document.createElement('button');
        btn.innerText = i;
        if (i === currentPage) btn.classList.add('active');
        btn.onclick = () => {
            currentPage = i;
            renderTable();
        };
        container.appendChild(btn);
    }
}

getAll();