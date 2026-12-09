// Custom New Tab: shortcuts you can add (+), rename / change / delete (right-click), and swap by dragging.
// Shortcuts are saved in the browser (extension storage; localStorage when opened as a plain web page).
"use strict";

(function ()
{
    var Defaults = [
        { name: "YouTube", url: "https://youtube.com/", icon: "icons/YouTube.ico" },
        { name: "Reddit", url: "https://reddit.com/", icon: "icons/Reddit.ico" },
        { name: "ChatGPT", url: "https://chatgpt.com/", icon: "icons/ChatGPT.png" },
        { name: "Animepahe", url: "https://animepahe.pw/", icon: "icons/animepahe.ico" },
        { name: "AnimeList", url: "https://myanimelist.net/animelist/Jack_Zicrosky", icon: "icons/AnimeList.ico" },
        { name: "Twitch", url: "https://www.twitch.tv/jack_zicrosky", icon: "icons/Twitch.ico" },
        { name: "Gmail", url: "https://mail.google.com/mail/u/0/#inbox", icon: "icons/Gmail.ico" },
        { name: "Roblox", url: "https://www.roblox.com/home", icon: "icons/Roblox.ico" },
        { name: "KHInsider", url: "https://downloads.khinsider.com/", icon: "icons/KHInsider.ico" },
        { name: "Nexus", url: "https://www.nexusmods.com/", icon: "icons/NexusMods.ico" },
        { name: "Gamebanana", url: "https://gamebanana.com/", icon: "icons/Gamebanana.ico" },
        { name: "Bingo", url: "https://beta.lockout.live/?_t=1762857996708&forceR2=true", icon: "icons/Lockout.ico" },
    ];

    var IsExtension = typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;
    var Shortcuts = [];
    var Grid = document.getElementById("bookmarks");

    // ---- Saving -------------------------------------------------------------------------------------------

    function Load(Done)
    {
        if (IsExtension)
        {
            chrome.storage.local.get({ shortcuts: null }, function (Got) { Done(Got.shortcuts); });
        }
        else
        {
            var Raw = null;
            try { Raw = JSON.parse(localStorage.getItem("shortcuts")); } catch (E) { /* none */ }
            Done(Raw);
        }
    }

    function Save()
    {
        if (IsExtension)
        {
            chrome.storage.local.set({ shortcuts: Shortcuts });
        }
        else
        {
            localStorage.setItem("shortcuts", JSON.stringify(Shortcuts));
        }
    }

    // ---- Icons --------------------------------------------------------------------------------------------

    // Own icon file if the shortcut has one; otherwise the browser's own saved icon for that site
    // (extension) or the site's /favicon.ico (web page). A letter tile if all fail.
    function IconUrl(S)
    {
        if (S.icon)
        {
            return S.icon;
        }
        if (IsExtension)
        {
            return chrome.runtime.getURL("/_favicon/?pageUrl=" + encodeURIComponent(S.url) + "&size=64");
        }
        try
        {
            return new URL(S.url).origin + "/favicon.ico";
        }
        catch (E)
        {
            return "";
        }
    }

    function Letter(S)
    {
        var Box = document.createElement("div");
        Box.className = "letter";
        Box.textContent = (S.name || "?").trim().charAt(0).toUpperCase() || "?";
        return Box;
    }

    // ---- Drawing ------------------------------------------------------------------------------------------

    function Render()
    {
        Grid.textContent = "";
        Shortcuts.forEach(function (S, Index)
        {
            var A = document.createElement("a");
            A.className = "tile";
            A.href = S.url;
            A.draggable = false;
            A.dataset.index = String(Index);
            A.title = S.url;

            var Icon = document.createElement("div");
            Icon.className = "icon";
            var Src = IconUrl(S);
            if (Src)
            {
                var Img = document.createElement("img");
                Img.alt = "";
                Img.draggable = false;
                Img.src = Src;
                Img.addEventListener("error", function () { Img.replaceWith(Letter(S)); });
                Icon.appendChild(Img);
            }
            else
            {
                Icon.appendChild(Letter(S));
            }

            var Label = document.createElement("span");
            Label.className = "label";
            Label.textContent = S.name;

            A.append(Icon, Label);
            Grid.appendChild(A);
        });

        var Add = document.createElement("a");
        Add.className = "tile add";
        Add.href = "#";
        Add.draggable = false;
        Add.title = "Add a shortcut";
        var AddIcon = document.createElement("div");
        AddIcon.className = "icon";
        var Plus = document.createElement("div");
        Plus.className = "letter";
        Plus.textContent = "+";
        AddIcon.appendChild(Plus);
        var AddLabel = document.createElement("span");
        AddLabel.className = "label";
        AddLabel.textContent = "Add";
        Add.append(AddIcon, AddLabel);
        Add.addEventListener("click", function (Event)
        {
            Event.preventDefault();
            OpenDialog("add", -1);
        });
        Grid.appendChild(Add);
    }

    // ---- Address cleanup ----------------------------------------------------------------------------------

    function CleanUrl(Text)
    {
        Text = (Text || "").trim();
        if (!Text)
        {
            return "";
        }
        if (!/^[a-z][a-z0-9+.-]*:/i.test(Text))
        {
            Text = "https://" + Text;
        }
        try
        {
            return new URL(Text).href;
        }
        catch (E)
        {
            return "";
        }
    }

    function NameFromUrl(Url)
    {
        try
        {
            var Host = new URL(Url).hostname.replace(/^www\./, "");
            var Part = Host.split(".")[0];
            return Part.charAt(0).toUpperCase() + Part.slice(1);
        }
        catch (E)
        {
            return "Shortcut";
        }
    }

    // ---- Add / rename / change address box ------------------------------------------------------------------

    var Dialog = document.getElementById("dialog");
    var FName = document.getElementById("f-name");
    var FUrl = document.getElementById("f-url");
    var DialogMode = "add";
    var DialogIndex = -1;

    function OpenDialog(Mode, Index)
    {
        DialogMode = Mode;
        DialogIndex = Index;
        var S = Shortcuts[Index] || { name: "", url: "" };
        document.getElementById("dialog-title").textContent = Mode === "add" ? "Add shortcut" : Mode === "rename" ? "Rename shortcut" : "Change address";
        document.getElementById("row-name").hidden = Mode === "edit";
        document.getElementById("row-url").hidden = Mode === "rename";
        FName.value = S.name;
        FUrl.value = S.url;
        Dialog.hidden = false;
        (Mode === "edit" ? FUrl : Mode === "rename" ? FName : FUrl).focus();
        if (Mode !== "add")
        {
            (Mode === "edit" ? FUrl : FName).select();
        }
    }

    function CloseDialog()
    {
        Dialog.hidden = true;
    }

    document.getElementById("dialog-form").addEventListener("submit", function (Event)
    {
        Event.preventDefault();
        if (DialogMode === "rename")
        {
            Shortcuts[DialogIndex].name = FName.value.trim() || Shortcuts[DialogIndex].name;
        }
        else
        {
            var Url = CleanUrl(FUrl.value);
            if (!Url)
            {
                FUrl.focus();
                FUrl.style.borderColor = "#f55";
                return;
            }
            FUrl.style.borderColor = "";
            if (DialogMode === "add")
            {
                Shortcuts.push({ name: FName.value.trim() || NameFromUrl(Url), url: Url });
            }
            else
            {
                var S = Shortcuts[DialogIndex];
                if (S.url !== Url)
                {
                    S.url = Url;
                    delete S.icon; // new site: use that site's own icon
                }
            }
        }
        Save();
        Render();
        CloseDialog();
    });

    document.getElementById("dialog-cancel").addEventListener("click", CloseDialog);
    Dialog.addEventListener("mousedown", function (Event)
    {
        if (Event.target === Dialog)
        {
            CloseDialog();
        }
    });

    // ---- Right-click menu ---------------------------------------------------------------------------------

    var Menu = document.getElementById("menu");
    var MenuIndex = -1;

    Grid.addEventListener("contextmenu", function (Event)
    {
        var Tile = Event.target.closest(".tile");
        if (!Tile || Tile.classList.contains("add"))
        {
            return;
        }
        Event.preventDefault();
        MenuIndex = Number(Tile.dataset.index);
        Menu.hidden = false;
        var X = Math.min(Event.clientX, window.innerWidth - Menu.offsetWidth - 6);
        var Y = Math.min(Event.clientY, window.innerHeight - Menu.offsetHeight - 6);
        Menu.style.left = X + "px";
        Menu.style.top = Y + "px";
    });

    Menu.addEventListener("click", function (Event)
    {
        var Act = Event.target.dataset.act;
        Menu.hidden = true;
        if (Act === "rename" || Act === "edit")
        {
            OpenDialog(Act, MenuIndex);
        }
        else if (Act === "delete")
        {
            Delete(MenuIndex);
        }
    });

    document.addEventListener("mousedown", function (Event)
    {
        if (!Menu.hidden && !Menu.contains(Event.target))
        {
            Menu.hidden = true;
        }
    });

    window.addEventListener("blur", function () { Menu.hidden = true; });

    // ---- Delete with Undo ---------------------------------------------------------------------------------

    var Toast = document.getElementById("toast");
    var ToastTimer = 0;
    var Removed = null;

    function Delete(Index)
    {
        Removed = { Item: Shortcuts[Index], Index: Index };
        Shortcuts.splice(Index, 1);
        Save();
        Render();
        document.getElementById("toast-text").textContent = "Deleted " + Removed.Item.name;
        Toast.hidden = false;
        clearTimeout(ToastTimer);
        ToastTimer = setTimeout(function () { Toast.hidden = true; Removed = null; }, 6000);
    }

    document.getElementById("toast-undo").addEventListener("click", function ()
    {
        if (Removed)
        {
            Shortcuts.splice(Removed.Index, 0, Removed.Item);
            Removed = null;
            Save();
            Render();
        }
        Toast.hidden = true;
    });

    // ---- Click, hold and drag to swap ------------------------------------------------------------------------

    var Press = null;   // { Tile, Index, X, Y }
    var Ghost = null;
    var Target = null;
    var JustDragged = false;

    Grid.addEventListener("pointerdown", function (Event)
    {
        var Tile = Event.target.closest(".tile");
        if (Event.button !== 0 || !Tile || Tile.classList.contains("add"))
        {
            return;
        }
        Press = { Tile: Tile, Index: Number(Tile.dataset.index), X: Event.clientX, Y: Event.clientY };
        document.body.classList.add("pressing");
    });

    // After a drop, icons keep their normal size until the mouse has moved on a little.
    var DropPoint = null;
    var Last = { X: 0, Y: 0 };
    document.addEventListener("pointermove", function (Event)
    {
        Last = { X: Event.clientX, Y: Event.clientY };
        if (DropPoint && Math.abs(Event.clientX - DropPoint.X) + Math.abs(Event.clientY - DropPoint.Y) > 12)
        {
            DropPoint = null;
            document.body.classList.remove("just-dropped");
        }
    });

    function StartDrag()
    {
        Ghost = Press.Tile.cloneNode(true);
        Ghost.classList.add("drag-ghost");
        Ghost.removeAttribute("href");
        document.body.appendChild(Ghost);
        Press.Tile.classList.add("drag-source");
        document.body.classList.add("dragging");
    }

    // Dashed icon outline on the spot where the shortcut will land (drawn above the dragged copy).
    var Outline = document.createElement("div");
    Outline.className = "drop-outline";
    Outline.hidden = true;
    document.body.appendChild(Outline);

    function SetTarget(Tile)
    {
        if (Target === Tile)
        {
            return;
        }
        if (Target)
        {
            Target.classList.remove("drop-target");
        }
        Target = Tile;
        Outline.hidden = !Target;
        if (Target)
        {
            Target.classList.add("drop-target");
            var Box = Target.querySelector(".icon").getBoundingClientRect();
            Outline.style.left = (Box.left - 6) + "px";
            Outline.style.top = (Box.top - 6) + "px";
            Outline.style.width = (Box.width + 12) + "px";
            Outline.style.height = (Box.height + 12) + "px";
        }
    }

    document.addEventListener("pointermove", function (Event)
    {
        if (!Press)
        {
            return;
        }
        if (!Ghost)
        {
            if (Math.abs(Event.clientX - Press.X) + Math.abs(Event.clientY - Press.Y) < 6)
            {
                return;
            }
            StartDrag();
        }
        Ghost.style.left = Event.clientX + "px";
        Ghost.style.top = Event.clientY + "px";
        var Under = document.elementFromPoint(Event.clientX, Event.clientY);
        var Tile = Under && Under.closest(".bookmarks .tile");
        SetTarget(Tile && Tile !== Press.Tile && !Tile.classList.contains("add") ? Tile : null);
    });

    function EndDrag(Drop)
    {
        if (Ghost)
        {
            if (Drop && Target)
            {
                var From = Press.Index;
                var To = Number(Target.dataset.index);
                var Keep = Shortcuts[From];
                Shortcuts[From] = Shortcuts[To];
                Shortcuts[To] = Keep;
                Save();
            }
            Ghost.remove();
            Ghost = null;
            SetTarget(null);
            document.body.classList.remove("dragging");
            document.body.classList.add("just-dropped");
            DropPoint = { X: Last.X, Y: Last.Y };
            JustDragged = true;
            setTimeout(function () { JustDragged = false; }, 0);
            Render();
        }
        Press = null;
        document.body.classList.remove("pressing");
    }

    document.addEventListener("pointerup", function () { EndDrag(true); });
    document.addEventListener("pointercancel", function () { EndDrag(false); });
    document.addEventListener("keydown", function (Event)
    {
        if (Event.key === "Escape")
        {
            EndDrag(false);
            Menu.hidden = true;
            CloseDialog();
        }
    });

    // A drag must not also open the shortcut.
    Grid.addEventListener("click", function (Event)
    {
        if (JustDragged)
        {
            Event.preventDefault();
            Event.stopPropagation();
        }
    }, true);

    // Ctrl+K focuses the search box.
    document.addEventListener("keydown", function (Event)
    {
        if ((Event.ctrlKey || Event.metaKey) && Event.key.toLowerCase() === "k")
        {
            Event.preventDefault();
            document.querySelector(".search-input").focus();
        }
    });

    // ---- Start --------------------------------------------------------------------------------------------

    // A layout.json next to this page (made by the laptop setup from the PC's layout) is applied once:
    // each new copy has a new "stamp", and after it is applied, changes made on this browser are kept.
    function LoadLayoutFile(Done)
    {
        if (!IsExtension)
        {
            Done(null);
            return;
        }
        fetch("layout.json").then(function (R) { return R.ok ? R.json() : null; }).catch(function () { return null; }).then(function (File)
        {
            if (!File || !Array.isArray(File.shortcuts) || !File.stamp)
            {
                Done(null);
                return;
            }
            chrome.storage.local.get({ layoutStamp: "" }, function (Got)
            {
                Done(Got.layoutStamp === File.stamp ? null : File);
            });
        });
    }

    Load(function (Saved)
    {
        LoadLayoutFile(function (File)
        {
            if (File)
            {
                Shortcuts = File.shortcuts;
                Save();
                chrome.storage.local.set({ layoutStamp: File.stamp });
            }
            else
            {
                Shortcuts = Array.isArray(Saved) ? Saved : Defaults.slice();
            }
            Render();
        });
    });
})();
