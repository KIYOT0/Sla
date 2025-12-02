$(document).ready(function() {
    // ============================================
    // ENVELOPE & LETTER FUNCTIONALITY
    // ============================================
    const envelope = $('#envelope');
    const btn_open = $("#open");
    const btn_reset = $("#reset");
    const letter = $("#draggable-letter");
    const letterContent = $(".letter-content");

    let isDragging = false;
    let startY;
    let scrollTop;
    let maxScroll;
    let lastY;
    let velocity = 0;
    let lastTime;
    let rafId;

    function updateMaxScroll() {
        maxScroll = letterContent.height() - letter.height();
        if (maxScroll < 0) maxScroll = 0;
    }

    function animateScroll() {
        if (!isDragging && Math.abs(velocity) > 0.1) {
            const newTop = parseInt(letterContent.css('top')) + velocity * 16;
            velocity *= 0.95;

            if (newTop > 0) {
                letterContent.css('top', '0');
                velocity = 0;
            } else if (newTop < -maxScroll) {
                letterContent.css('top', -maxScroll + 'px');
                velocity = 0;
            } else {
                letterContent.css('top', newTop + 'px');
                rafId = requestAnimationFrame(animateScroll);
            }
        }
    }

    setTimeout(updateMaxScroll, 100);

    function open() {
        envelope.addClass("open").removeClass("close");
    }

    function close() {
        envelope.addClass("close").removeClass("open");
        letterContent.css('top', '0');
    }

    envelope.on('click touchend', function(e) {
        if (!isDragging) open();
        e.preventDefault();
    });

    btn_open.click(open);
    btn_reset.click(close);

    letter.on('mousedown touchstart', function(e) {
        isDragging = true;
        letter.addClass('dragging');
        letterContent.addClass('dragging');

        const touch = e.type === 'touchstart' ? e.touches[0] : e;
        startY = touch.pageY;
        lastY = startY;
        lastTime = Date.now();
        velocity = 0;

        scrollTop = parseInt(letterContent.css('top')) || 0;
        cancelAnimationFrame(rafId);

        e.preventDefault();
    });

    $(document).on('mousemove touchmove', function(e) {
        if (!isDragging) return;

        const touch = e.type === 'touchmove' ? e.touches[0] : e;
        const currentY = touch.pageY;
        const currentTime = Date.now();

        const deltaY = currentY - lastY;
        const deltaTime = currentTime - lastTime;
        
        if (deltaTime > 0) velocity = deltaY / deltaTime;

        const diff = startY - currentY;
        let newTop = scrollTop - diff;

        if (newTop > 0) newTop *= 0.2;
        else if (newTop < -maxScroll) {
            const overScroll = -(newTop + maxScroll);
            newTop = -maxScroll - (overScroll * 0.2);
        }

        letterContent.css('top', newTop + 'px');

        lastY = currentY;
        lastTime = currentTime;

        e.preventDefault();
    });

    $(document).on('mouseup touchend', function() {
        if (!isDragging) return;

        isDragging = false;
        letter.removeClass('dragging');
        letterContent.removeClass('dragging');

        requestAnimationFrame(animateScroll);
    });

    $(window).on('resize', updateMaxScroll);

    // ============================================
    // MUSIC PLAYER FUNCTIONALITY
    // ============================================
    
    const playlist = [
        { title: "Meddle About", artist: "Chase Atlantic", url: "music/meddle_about.mp3", cover: "https://via.placeholder.com/60/ea59bc/ffffff?text=Meddle" },
        { title: "Swim", artist: "Chase Atlantic", url: "music/swim.mp3", cover: "https://via.placeholder.com/60/f4effc/2a2530?text=Swim" },
        { title: "Slow Down", artist: "Chase Atlantic", url: "music/slow_down.mp3", cover: "https://via.placeholder.com/60/2a2530/f4effc?text=Slow" },
        { title: "It Will Rain", artist: "Bruno Mars", url: "music/it_will_rain.mp3", cover: "https://via.placeholder.com/60/ea59bc/fff?text=Rain" },
        { title: "Best Part", artist: "Daniel Caesar", url: "music/best_part.mp3", cover: "https://via.placeholder.com/60/f4effc/ea59bc?text=Best" },
        { title: "Perfect", artist: "One Direction", url: "music/perfect.mp3", cover: "https://via.placeholder.com/60/3d3447/f4effc?text=Perfect" },
        { title: "Birds of a Feather", artist: "Billie Eilish", url: "music/birds_of_a_feather.mp3", cover: "https://via.placeholder.com/60/ea59bc/2a2530?text=Birds" },
        { title: "Baby I'm Yours", artist: "Arctic Monkeys", url: "music/baby_im_yours.mp3", cover: "https://via.placeholder.com/60/f4effc/ea59bc?text=Baby" },
        { title: "Golden Hour", artist: "JVKE", url: "music/golden_hour.mp3", cover: "https://via.placeholder.com/60/ea59bc/fff?text=Golden" },
        { title: "Until I Found You", artist: "Stephen Sanchez", url: "music/until_i_found_you.mp3", cover: "https://via.placeholder.com/60/2a2530/ea59bc?text=Found" },
        { title: "Church", artist: "Chase Atlantic", url: "music/church.mp3", cover: "https://via.placeholder.com/60/f4effc/2a2530?text=Church" }
    ];

    let currentTrackIndex = 0;
    let isPlaying = false;

    const audio = document.getElementById('audio-player');
    const playBtn = document.getElementById('play-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const progressSlider = document.getElementById('progress-slider');
    const progress = document.getElementById('progress');
    const currentTimeEl = document.getElementById('current-time');
    const durationEl = document.getElementById('duration');
    const trackTitle = document.getElementById('track-title');
    const trackArtist = document.getElementById('track-artist');
    const albumCover = document.getElementById('album-cover');
    const playlistItems = document.getElementById('playlist-items');

    function formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2,'0')}`;
    }

    function loadTrack(index) {
        if (index < 0 || index >= playlist.length) return;
        currentTrackIndex = index;
        const track = playlist[index];
        trackTitle.textContent = track.title;
        trackArtist.textContent = track.artist;
        albumCover.src = track.cover;
        audio.src = track.url;
        updatePlaylistUI();
    }

    function updatePlaylistUI() {
        playlistItems.innerHTML = '';
        playlist.forEach((track, index) => {
            const item = document.createElement('div');
            item.className = `playlist-item ${index === currentTrackIndex ? 'active' : ''}`;
            item.innerHTML = `
                <div class="playlist-item-title">${track.title}</div>
                <div class="playlist-item-artist">${track.artist}</div>
            `;
            item.addEventListener('click', () => {
                loadTrack(index);
                play();
            });
            playlistItems.appendChild(item);
        });
    }

    function play() {
        isPlaying = true;
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        audio.play();
    }

    function pause() {
        isPlaying = false;
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        audio.pause();
    }

    function togglePlay() {
        if (isPlaying) pause();
        else play();
    }

    function nextTrack() {
        currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
        loadTrack(currentTrackIndex);
        play();
    }

    function prevTrack() {
        currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
        loadTrack(currentTrackIndex);
        play();
    }

    audio.addEventListener('timeupdate', () => {
        const percent = (audio.currentTime / audio.duration) * 100;
        progress.style.width = percent + '%';
        progressSlider.value = percent;
        currentTimeEl.textContent = formatTime(audio.currentTime);
    });

    audio.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('ended', nextTrack);

    progressSlider.addEventListener('input', (e) => {
        const percent = e.target.value;
        const time = (percent / 100) * audio.duration;
        audio.currentTime = time;
    });

    playBtn.addEventListener('click', togglePlay);
    nextBtn.addEventListener('click', nextTrack);
    prevBtn.addEventListener('click', prevTrack);

    loadTrack(0);
    updatePlaylistUI();
});
