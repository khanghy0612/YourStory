    const token = CheckLogin();

    async function LoadLists(order)
    {
        localStorage.setItem("listOrder", order);
        document.getElementById("notice").innerText = "";

        try
        {
            const response = await fetch(
                `${URL}/List/sort/${order}`,
                {
                    headers:
                    {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const lists = await HandleResponse(response);

            const listContainer = document.getElementById("listContainer");
            listContainer.innerHTML = "";

            for (const list of lists)
            {
                const day = new Date(list.created_day).toLocaleDateString("vi-VN");

                listContainer.innerHTML +=
                `<div class="list-card">
                    <h3>${list.lists_name}</h3>
                    <p class="list-date">${day}</p>

                    <div class="list-actions">
                        <a class="list-button" href="view-list.html?id=${list.id}">
                            Xem
                        </a>

                        <button class="list-button" onclick="ShowDeleteModal(${list.id})">
                            Xóa
                        </button>
                    </div>
                </div>`;
            }
        }
        catch (error)
        {
            if (error.message === "Failed to fetch")
                document.getElementById("notice").innerText =
                    "Chưa thể kết nối với máy chủ.";
            else if (error.status === 401)
            {
                localStorage.removeItem("token");
                document.getElementById("notice").innerText =
                    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
            }
            else
                document.getElementById("notice").innerText =
                    "Không thể tải danh sách. Vui lòng thử lại.";
        }
    }

    const savedOrder = localStorage.getItem("listOrder") || "desc";
    LoadLists(savedOrder);

    async function CreateList()
    {
        const name = document.getElementById("listName").value.trim();

        if (name === "")
        {
            document.getElementById("notice").innerText =
                "Chưa nhập tên danh mục";
            return;
        }

        document.getElementById("notice").innerText = "";

        try
        {
            const response = await fetch(
                `${URL}/List`,
                {
                    method: "POST",
                    headers:
                    {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(
                    {
                        lists_name: name
                    })
                }
            );

            await HandleResponse(response);

            document.getElementById("listName").value = "";
            await LoadLists("desc");
        }
        catch (error)
        {
            if (error.message === "Failed to fetch")
                document.getElementById("notice").innerText =
                    "Chưa thể kết nối với máy chủ.";
            else if (error.status === 401)
            {
                localStorage.removeItem("token");
                document.getElementById("notice").innerText =
                    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
            }
            else
                document.getElementById("notice").innerText =
                    "Không thể tạo danh mục. Vui lòng thử lại.";
        }
    }


    // Rename list
    async function RenameList(id)
    {
        const newName = prompt("Nhập tên mới cho danh mục: ");

        if (newName === null || newName.trim() === "")
            return;

        document.getElementById("notice").innerText = "";

        try
        {
            const response = await fetch(
                `${URL}/List/${id}?newName=${encodeURIComponent(newName.trim())}`,
                {
                    method: "PUT",
                    headers:
                    {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            await HandleResponse(response);
            LoadLists(localStorage.getItem("listOrder") || "desc");
        }
        catch (error)
        {
            if (error.message === "Failed to fetch")
                document.getElementById("notice").innerText =
                    "Chưa thể kết nối với máy chủ.";
            else if (error.status === 401)
            {
                localStorage.removeItem("token");
                document.getElementById("notice").innerText =
                    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
            }
            else if (error.status === 403)
                document.getElementById("notice").innerText =
                    "Bạn không có quyền đổi tên danh sách này.";
            else if (error.status === 404)
                document.getElementById("notice").innerText =
                    "Không tìm thấy danh sách cần đổi tên.";
            else
                document.getElementById("notice").innerText =
                    "Không thể đổi tên danh sách. Vui lòng thử lại.";
        }
    }



    // Delete List
    async function DeleteList(id)
    {
        HideDeleteModal(id);
        document.getElementById("notice").innerText = "";

        try
        {
            const response = await fetch(
                `${URL}/List/${id}`,
                {
                    method: "DELETE",
                    headers:
                    {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            await HandleResponse(response);
            LoadLists(localStorage.getItem("listOrder") || "desc");
        }
        catch (error)
        {
            if (error.message === "Failed to fetch")
                document.getElementById("notice").innerText =
                    "Chưa thể kết nối với máy chủ.";
            else if (error.status === 401)
            {
                localStorage.removeItem("token");
                document.getElementById("notice").innerText =
                    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
            }
            else if (error.status === 403)
                document.getElementById("notice").innerText =
                    "Bạn không có quyền xóa danh sách này.";
            else if (error.status === 404)
                document.getElementById("notice").innerText =
                    "Không tìm thấy danh sách cần xóa.";
            else
                document.getElementById("notice").innerText =
                    "Không thể xóa danh sách. Vui lòng thử lại.";
        }
    }


// Delete Modal
let selectedListId = null;

function ShowDeleteModal(id)
{
    selectedListId = id;
    document.getElementById("deleteModal").style.display = "flex";
}

function HideDeleteModal(id)
{
    selectedListId = id;
    document.getElementById("deleteModal").style.display = "none";
}

document.getElementById("cancelDelete").addEventListener("click", HideDeleteModal);

document.getElementById("confirmDelete").addEventListener("click", () =>
{
    if (selectedListId !== null)
    DeleteList(selectedListId);
});

document.getElementById("deleteModal").addEventListener("click", (event) =>
{
    if (event.target.id === "deleteModal")
        HideDeleteModal();
});

