    const token = CheckLogin();
    const username = localStorage.getItem("username");
    const writeName = localStorage.getItem("writeName");
    
    const avatar = document.getElementById("home-avatar");
    const defaultAvatar = "../assets/default-avatar.jpg";



    document.getElementById("hello").innerText=`${writeName}, Mùa Đông sao rồi !`;

    async function LoadAvatar()
    {
        try
        {
            const response = await fetch(`${URL}/User/profile`,
            {
                method: "GET",
                headers:
                {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await HandleResponse(response);

            if (data.avatar_url)
            {
                document.getElementById("home-avatar").src =
                    `https://localhost:7145${data.avatar_url}`;
            }
            else 
            {
                avatar.src = defaultAvatar;
            }

        }
        catch(error)
        {
            console.error(error);
        }
    }

    LoadAvatar();