    async function Login()
    {
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        document.getElementById("notice").innerText = "";

        try
        {
            const params = new URLSearchParams({
            email: email,
            pass: password
            });

            const response = await fetch(`${URL}/User/login?${params}`, {
                method: "POST"
            });

            const data = await HandleResponse(response);
            localStorage.setItem("token", data.token );
            localStorage.setItem("username", data.users_name );
            localStorage.setItem("writeName", data.write_name);
            window.location.href = "home.html";
        }
        catch(error )
        {
            if (error.status === 401)
                document.getElementById("notice").innerText = "Sai email hoặc mật khẩu.";

            else if (error.message === "Failed to fetch")
                document.getElementById("notice").innerText = "Chưa thể kết nối với máy chủ.";
            
            else
                document.getElementById("notice").innerText = "Đã xảy ra lỗi.";
        }
    }