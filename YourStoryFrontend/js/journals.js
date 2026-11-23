const token = CheckLogin();

async function LoadJournals(order)
{
    localStorage.setItem("journalOrder", order);

    document.getElementById("notice").innerText = "";

    try
    {
        const response = await fetch(
            `${URL}/Journal/sort/${order}`,
            {
                headers:
                {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const journals = await HandleResponse(response);

        const publishedContainer = document.getElementById("publishedContainer");
        const draftContainer = document.getElementById("draftContainer");

        publishedContainer.innerHTML = "";
        draftContainer.innerHTML = "";

        for (const journal of journals)
        {
            const day = new Date(journal.posted_day).toLocaleDateString("vi-VN");

            // Bản nháp
            if (journal.is_draft)
            {
                draftContainer.innerHTML +=
                `<div class="journal-card">
                    <h3> #${journal.title}</h3>
                    <p class="journal-date" >${day}</p>

                    <div class="journal-actions">
                        <button class="journal-button" type="button"
                            onclick="window.location.href='write-journal.html?id=${journal.id}'">
                            Sửa
                        </button>

                        <button class="journal-button" type="button"
                            onclick="ShowDeleteModal(${journal.id})">
                            Xóa
                        </button>
                    </div>
                </div>`;
            }

            // Nhật ký đã đăng
            else
            {
                publishedContainer.innerHTML +=
                `<div class="journal-card">
                    <h3> #${journal.title}</h3>
                    <p class="journal-date" >${day}</p>

                    <div class="journal-actions">
                        <button class="journal-button" type="button"
                            onclick="window.location.href='view-journal.html?id=${journal.id}'">
                            Xem
                        </button>

                        <button class="journal-button" type="button"
                            onclick="ShowDeleteModal(${journal.id})">
                            Xóa
                        </button>
                        
                    </div>
                </div>`;
            }
        }
    }
    catch (error)
    {
        if (error.message === "Failed to fetch")
        {
            document.getElementById("notice").innerText = "Chưa thể kết nối với máy chủ.";
        }
        else if (error.status === 401)
        {
            localStorage.removeItem("token");
            document.getElementById("notice").innerText =
                "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
        }
        else
        {
            document.getElementById("notice").innerText =
                "Không thể tải danh sách nhật ký. Vui lòng thử lại.";
        }
    }
}

const savedOrder = localStorage.getItem("journalOrder") || "desc";
LoadJournals(savedOrder);


async function DeleteJournal(id)
{
    HideDeleteModal();
    
    try
    {
        const response = await fetch(
            `${URL}/Journal/${id}`,
            {
                method: "DELETE",
                headers:
                {
                    "Authorization": `Bearer ${token}`
                }
            }
        );
        await HandleResponse(response);
        LoadJournals(localStorage.getItem("journalOrder") || "desc");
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
                "Bạn không có quyền xóa nhật ký này.";

        else if (error.status === 404)
            document.getElementById("notice").innerText =
                "Không tìm thấy nhật ký cần xóa.";

        else
            document.getElementById("notice").innerText =
                "Không thể xóa nhật ký. Vui lòng thử lại.";
    }
            
}

// Delete Modal
let selectedJournalId = null;

function ShowDeleteModal(id)
{
    selectedJournalId = id;
    document.getElementById("deleteModal").style.display = "flex";
}

function HideDeleteModal()
{
    selectedJournalId = null;
    document.getElementById("deleteModal").style.display = "none";
}

document.getElementById("cancelDelete").addEventListener("click", HideDeleteModal);

document.getElementById("confirmDelete").addEventListener("click", () =>
{
    if (selectedJournalId !== null)
        DeleteJournal(selectedJournalId);
});

document.getElementById("deleteModal").addEventListener("click", (event) =>
{
    if (event.target.id === "deleteModal")
        HideDeleteModal();
});

