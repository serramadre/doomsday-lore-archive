/* =========================================
   SUPABASE CONNECTION
========================================= */

const SUPABASE_URL = "https://cfxlkbdsqjbiqcrzaaxi.supabase.co";

const SUPABASE_KEY = "sb_publishable_3IdiT2vi6CfH7e1zcWzvxg_MY80iNtN";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

/* =========================================
   DOOMSDAY // LORE ARCHIVE
   MAIN JAVASCRIPT
========================================= */


/* =========================================
   BOOT SCREEN
========================================= */

const bootScreen = document.getElementById("bootScreen");
const bootProgress = document.getElementById("bootProgress");
const bootText = document.getElementById("bootText");

const bootMessages = [
    "LOADING MARVEL DATABASE...",
    "CONNECTING TO LORE ARCHIVE...",
    "INDEXING MOVIES...",
    "RESTORING WATCH HISTORY...",
    "PREPARING MEMORY STORAGE...",
    "ARCHIVE READY."
];

let bootValue = 0;
let bootMessageIndex = 0;

const bootInterval = setInterval(() => {

    bootValue += Math.floor(Math.random() * 12) + 5;

    if (bootValue >= 100) {
        bootValue = 100;
    }

    bootProgress.style.width = bootValue + "%";

    if (bootMessageIndex < bootMessages.length) {
        bootText.textContent = bootMessages[bootMessageIndex];
        bootMessageIndex++;
    }

    if (bootValue >= 100) {

        clearInterval(bootInterval);

        setTimeout(() => {
            bootScreen.style.opacity = "0";
            bootScreen.style.transition = "opacity 0.5s ease";

            setTimeout(() => {
                bootScreen.style.display = "none";
            }, 500);

        }, 500);
    }

}, 180);


/* =========================================
   DOOMSDAY COUNTDOWN
========================================= */

/*
   IMPORTANT:
   Change this date when the official
   Avengers: Doomsday release date is confirmed.
*/

const doomsdayDate = new Date("December 18, 2026 00:00:00").getTime();


function updateCountdown() {

    const now = new Date().getTime();

    const difference = doomsdayDate - now;

    if (difference <= 0) {

        document.getElementById("days").textContent = "000";
        document.getElementById("hours").textContent = "00";
        document.getElementById("minutes").textContent = "00";
        document.getElementById("seconds").textContent = "00";

        return;
    }

    const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
    );

    const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
    );

    const seconds = Math.floor(
        (difference / 1000) % 60
    );

    document.getElementById("days").textContent =
        String(days).padStart(3, "0");

    document.getElementById("hours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("minutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("seconds").textContent =
        String(seconds).padStart(2, "0");
}


updateCountdown();

setInterval(updateCountdown, 1000);

/* =========================================
   SHARED MOVIE DATABASE
========================================= */

let movies = [];


/* =========================================
   LOAD MOVIES FROM SUPABASE
========================================= */

async function loadMovies() {

    const { data, error } = await supabaseClient
        .from("movies")
        .select("*")
        .order("id", { ascending: true });


    if (error) {

        console.error("MOVIE DATABASE ERROR:", error);

        alert(
            "Unable to connect to the movie archive. " +
            "Please check your Supabase connection."
        );

        return;
    }


    movies = data;

    renderMovies();

}


/* =========================================
   CREATE MOVIE CARDS
========================================= */

function renderMovies() {

    const phaseContainers = {

        1: document.getElementById("phaseOneMovies"),

        2: document.getElementById("phaseTwoMovies"),

        3: document.getElementById("phaseThreeMovies"),

        4: document.getElementById("phaseFourMovies")

    };


    Object.values(phaseContainers).forEach(container => {

        container.innerHTML = "";

    });


    movies.forEach((movie, index) => {

        /*
            For now we divide the movies
            according to their ID.
        */

        let phase;

        if (movie.id <= 6) {

            phase = 1;

        } else if (movie.id <= 12) {

            phase = 2;

        } else if (movie.id <= 22) {

            phase = 3;

        } else {

            phase = 4;

        }


        const container =
            phaseContainers[phase];


        const card =
            document.createElement("article");


        card.className =
            "movie-card" +
            (movie.watched ? " watched" : "");


        card.innerHTML = `

            <span class="movie-number">
                MOVIE ${String(index + 1).padStart(2, "0")}
            </span>


            ${
                movie.watched
                ? `<span class="watched-label">
                        ✓ WATCHED
                   </span>`
                : ""
            }


            <h4>
                ${escapeHTML(movie.title)}
            </h4>


            <div class="movie-year">
                ${movie.year}
            </div>


            <p class="movie-description">
                ${escapeHTML(movie.description)}
            </p>


            <div class="movie-actions">

                <button
                    class="watch-button"
                    data-movie-id="${movie.id}"
                >

                    ${
                        movie.watched
                        ? "✓ MARK AS UNWATCHED"
                        : "MARK AS WATCHED"
                    }

                </button>

            </div>

        `;


        const button =
            card.querySelector(".watch-button");


        button.addEventListener("click", () => {

            toggleWatched(movie.id);

        });


        container.appendChild(card);

    });


    updateProgress();

}


/* =========================================
   WATCH / UNWATCH
========================================= */

async function toggleWatched(movieId) {

    const movie =
        movies.find(item => item.id === movieId);


    if (!movie) {
        return;
    }


    const newWatchedState =
        !movie.watched;


    const { error } = await supabaseClient

        .from("movies")

        .update({

            watched: newWatchedState,

            watched_at:
                newWatchedState
                ? new Date().toISOString()
                : null

        })

        .eq("id", movieId);


    if (error) {

        console.error(
            "WATCH UPDATE ERROR:",
            error
        );

        alert(
            "Could not save the watch status."
        );

        return;
    }


    movie.watched =
        newWatchedState;


    movie.watched_at =
        newWatchedState
        ? new Date().toISOString()
        : null;


    renderMovies();

}


/* =========================================
   PROGRESS
========================================= */

function updateProgress() {

    const total =
        movies.length;


    const watched =
        movies.filter(movie => movie.watched).length;


    const percentage =
        total === 0
        ? 0
        : Math.round(
            (watched / total) * 100
        );


    document.getElementById(
        "progressText"
    ).textContent =
        `${watched} / ${total} WATCHED`;


    document.getElementById(
        "progressPercent"
    ).textContent =
        `${percentage}%`;


    document.getElementById(
        "progressFill"
    ).style.width =
        `${percentage}%`;


    const currentMovie =
        movies.find(
            movie => !movie.watched
        );


    document.getElementById(
        "currentMovie"
    ).textContent =

        currentMovie
        ? currentMovie.title
        : "LORE COMPLETE";

}


/* =========================================
   INITIALIZE MOVIES
========================================= */

loadMovies();


/* =========================================
   NAVIGATION
========================================= */

const navButtons =
    document.querySelectorAll(".nav-button");

const pageSections =
    document.querySelectorAll(".page-section");


navButtons.forEach(button => {

    button.addEventListener("click", () => {

        const target =
            button.dataset.section;


        navButtons.forEach(btn => {
            btn.classList.remove("active");
        });


        pageSections.forEach(section => {
            section.classList.remove("active");
        });


        button.classList.add("active");


        document
            .getElementById(target)
            .classList.add("active");


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});


/* =========================================
   SHARED NOTES
========================================= */

let notes = [];


/* =========================================
   LOAD NOTES
========================================= */

async function loadNotes() {

    const { data, error } = await supabaseClient
        .from("notes")
        .select("*")
        .order("created_at", {
            ascending: false
        });


    if (error) {

        console.error(
            "NOTES DATABASE ERROR:",
            error
        );

        return;
    }


    notes = data || [];

    renderNotes();

}


/* =========================================
   DISPLAY NOTES
========================================= */

function renderNotes() {

    const notesList =
        document.getElementById("notesList");


    if (notes.length === 0) {

        notesList.innerHTML = `

            <div class="empty-state">

                <span>✦</span>

                <p>
                    NO NOTES YET.
                </p>

                <small>
                    Your lore discoveries will appear here.
                </small>

            </div>

        `;

        return;
    }


    notesList.innerHTML = "";


    notes.forEach(note => {

        const noteElement =
            document.createElement("div");


        noteElement.className = "note";


        const date =
            new Date(
                note.created_at
            ).toLocaleString();


        noteElement.innerHTML = `

            <h3>
                ${escapeHTML(note.title)}
            </h3>

            <div class="note-date">
                ${date}
            </div>

            <p>
                ${escapeHTML(note.content)}
            </p>

            <button
                class="delete-note"
                data-note-id="${note.id}"
            >
                DELETE
            </button>

        `;


        noteElement
            .querySelector(".delete-note")
            .addEventListener(
                "click",
                () => deleteNote(note.id)
            );


        notesList.appendChild(
            noteElement
        );

    });

}


/* =========================================
   SAVE NOTE
========================================= */

async function saveNote() {

    const title =
        document
            .getElementById("noteTitle")
            .value
            .trim();


    const content =
        document
            .getElementById("noteContent")
            .value
            .trim();


    if (!title || !content) {

        alert(
            "Please write both a title and a note."
        );

        return;
    }


    const { data, error } =
        await supabaseClient
            .from("notes")
            .insert({

                id: Date.now(),

                title: title,

                content: content

            })
            .select()
            .single();


    if (error) {

        console.error(
            "SAVE NOTE ERROR:",
            error
        );

        alert(
            "Could not save the note."
        );

        return;
    }


    notes.unshift(data);


    document
        .getElementById("noteTitle")
        .value = "";


    document
        .getElementById("noteContent")
        .value = "";


    renderNotes();

}


document
    .getElementById("saveNote")
    .addEventListener(
        "click",
        saveNote
    );


/* =========================================
   DELETE NOTE
========================================= */

async function deleteNote(id) {

    const { error } =
        await supabaseClient
            .from("notes")
            .delete()
            .eq("id", id);


    if (error) {

        console.error(
            "DELETE NOTE ERROR:",
            error
        );

        alert(
            "Could not delete the note."
        );

        return;
    }


    notes =
        notes.filter(
            note => note.id !== id
        );


    renderNotes();

}


/* =========================================
   INITIALIZE NOTES
========================================= */

loadNotes();


/* =========================================
   SAFELY DISPLAY USER TEXT
========================================= */

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


/* =========================================
   SHARED PHOTO GALLERY
========================================= */

let photos = [];


/* =========================================
   LOAD PHOTOS
========================================= */

async function loadPhotos() {

    const { data, error } = await supabaseClient
        .from("photos")
        .select("*")
        .order("created_at", {
            ascending: false
        });

    if (error) {

        console.error(
            "PHOTO DATABASE ERROR:",
            error
        );

        return;
    }

    console.log("PHOTOS FROM DATABASE:", data);

    photos = data || [];

    renderPhotos();
}


/* =========================================
   DISPLAY PHOTOS
========================================= */

function renderPhotos() {

    const gallery =
        document.getElementById("photoGallery");


    if (!gallery) {
        console.error("photoGallery element not found.");
        return;
    }


    if (photos.length === 0) {

        gallery.innerHTML = `

            <div class="empty-state">

                <span>♡</span>

                <p>
                    NO MEMORIES YET.
                </p>

                <small>
                    Your movie nights will live here.
                </small>

            </div>

        `;

        return;
    }


    gallery.innerHTML = "";


    photos.forEach(photo => {

        const item =
            document.createElement("div");


        item.className = "photo-item";


        const image =
            document.createElement("img");

        image.src = photo.image_url;

        image.alt = "Movie night memory";

        image.loading = "lazy";


        image.onload = () => {

            console.log(
                "PHOTO LOADED:",
                photo.image_url
            );

        };


        image.onerror = () => {

            console.error(
                "PHOTO FAILED TO LOAD:",
                photo.image_url
            );

        };


        const deleteButton =
            document.createElement("button");

        deleteButton.className =
            "delete-photo";

        deleteButton.textContent = "×";


        deleteButton.addEventListener(
            "click",
            () => deletePhoto(photo)
        );


        item.appendChild(image);

        item.appendChild(deleteButton);

        gallery.appendChild(item);

    });

}


/* =========================================
   UPLOAD PHOTOS
========================================= */

document
    .getElementById("photoInput")
    .addEventListener(
        "change",
        async function(event) {

            const files =
                Array.from(event.target.files);


            if (files.length === 0) {
                return;
            }


            for (const file of files) {

                await uploadPhoto(file);

            }


            event.target.value = "";

            await loadPhotos();

        }
    );


/* =========================================
   UPLOAD ONE PHOTO
========================================= */

async function uploadPhoto(file) {

    /*
        Give every file a unique name so
        two uploads never overwrite each other.
    */

    const fileExtension =
        file.name.split(".").pop();


    const fileName =`${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExtension}`;

    const filePath =
        `watch-memories/${fileName}`;


    /* -------------------------------
       Upload image to Storage
    -------------------------------- */

    const { error: uploadError } =
        await supabaseClient
            .storage
            .from("movie-photos")
            .upload(
                filePath,
                file
            );


    if (uploadError) {

        console.error(
            "PHOTO UPLOAD ERROR:",
            uploadError
        );

        alert(
            "Could not upload this photo."
        );

        return;
    }


    /* -------------------------------
       Get public image URL
    -------------------------------- */

    const { data: publicUrlData } =
    supabaseClient
        .storage
        .from("movie-photos")
        .getPublicUrl(filePath);

    const imageUrl =
        publicUrlData.publicUrl;

    console.log("PHOTO URL:", imageUrl);


    /* -------------------------------
       Save URL in database
    -------------------------------- */

    const { error: databaseError } =
        await supabaseClient
            .from("photos")
            .insert({

                id: Date.now(),

                image_url: imageUrl

            });


    if (databaseError) {

        console.error(
            "PHOTO DATABASE ERROR:",
            databaseError
        );

        /*
            If the database insert fails,
            remove the uploaded file so
            we don't leave orphaned images.
        */

        await supabaseClient
            .storage
            .from("movie-photos")
            .remove([
                filePath
            ]);


        alert(
            "The photo uploaded, but could not be saved."
        );

    }

}


/* =========================================
   DELETE PHOTO
========================================= */

async function deletePhoto(photo) {

    const confirmed =
        confirm(
            "Delete this movie-night memory?"
        );


    if (!confirmed) {
        return;
    }


    /*
        Extract the Storage path from
        the public URL.
    */

    const marker =
        "/movie-photos/";


    const markerIndex =
        photo.image_url.indexOf(marker);


    if (markerIndex === -1) {

        console.error(
            "Could not find photo storage path."
        );

        return;
    }


    const filePath =
        photo.image_url.substring(
            markerIndex + marker.length
        );


    /* -------------------------------
       Delete from Storage
    -------------------------------- */

    const { error: storageError } =
        await supabaseClient
            .storage
            .from("movie-photos")
            .remove([
                filePath
            ]);


    if (storageError) {

        console.error(
            "PHOTO STORAGE DELETE ERROR:",
            storageError
        );

        alert(
            "Could not delete the photo."
        );

        return;
    }


    /* -------------------------------
       Delete database record
    -------------------------------- */

    const { error: databaseError } =
        await supabaseClient
            .from("photos")
            .delete()
            .eq("id", photo.id);


    if (databaseError) {

        console.error(
            "PHOTO DATABASE DELETE ERROR:",
            databaseError
        );

        alert(
            "The image was removed, but its record could not be deleted."
        );

        return;
    }


    photos =
        photos.filter(
            item => item.id !== photo.id
        );


    renderPhotos();

}


/* =========================================
   INITIALIZE PHOTOS
========================================= */

loadPhotos();


/* =========================================
   INITIALIZE
========================================= */

renderMovies();

renderPhotos();