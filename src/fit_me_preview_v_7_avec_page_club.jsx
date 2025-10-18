import React, { useEffect, useMemo, useState } from "react";

// ---- Focus-safe input + eye button helpers ----
function StableInput(props) {
  const { value, onChange, type = "text", placeholder, id, autoComplete, className } = props;
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement === el) {
      const pos = el.selectionStart ?? String(value ?? "").length;
      requestAnimationFrame(() => {
        el.focus();
        try { el.setSelectionRange(pos, pos); } catch {}
      });
    }
  });
  return (
    <input
      ref={ref}
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoComplete={autoComplete}
      className={className || "px-3 py-2 rounded-xl border w-full"}
    />
  );
}

function EyeButton({ onClick, label }) {
  return (
    <button
      type="button"
      aria-label={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="absolute right-2 top-1/2 -translate-y-1/2 px-2"
      tabIndex={-1}
    >
      👁
    </button>
  );
}
// ---- End helpers ----


// FitMe – Sport Dating & Partner Finder (single-file preview)
// Notes:
// - No backend; all data is in-memory.
// - Images: paste public URLs. (File inputs are mocked.)
// - Chats auto-expire from the UI after 24h (display filter).
// - Tailwind classes assumed available by the preview runtime.

// ---------- Types (lightweight TS for editor help; ignored at runtime) ----------
// eslint-disable-next-line @typescript-eslint/no-unused-vars
/** @typedef {"Homme"|"Femme"|"Non binaire"} Gender */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
/** @typedef {"En couple"|"Célibataire"|""} Status */

// Sports list
/** @typedef {(
  "Padel"|"Tennis"|"Course à pied"|"Musculation"|"Yoga"|"Pilate"|"CrossFit"|"Squash"|"badminton"|"pickleball"
)} SportKey */

/** @typedef {{id:string,userId:string,text:string,image?:string,ts:number}} FeedPost */

/** @type {SportKey[]} */
const ALL_SPORTS = [
  "Padel",
  "Tennis",
  "badminton",
  "pickleball",
  "Course à pied",
  "Musculation",
  "Yoga",
  "Pilate",
  "CrossFit",
  "Squash",
];

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const TIME_SLOTS = [
  "07:00-09:00",
  "09:00-12:00",
  "12:00-14:00",
  "14:00-16:00",
  "16:00-18:00",
  "18:00-20:00",
  "20:00-22:00",
];

const LEVELS = ["Débutant", "Intermédiaire", "Avancé", "Compétition"];

const CLUBS = [
  "RM Club Forback",
  "RM Club Tamarin",
  "Tennis Club Labourdonnais",
  "CrossFit Nord",
  "Isla padel",
  "Ennoia",
  "Zen Yoga Studio",
  "Fit Lab Gym",
  "Squash Arena",
];

// ---------- Data Models (JSDoc for clarity) ----------
/** @typedef {{sport: SportKey, level: typeof LEVELS[number]}} ProfileSport */
/** @typedef {{days: string[], slots: string[]}} Availability */
/** @typedef {{
  id:string; pseudo:string; password:string; avatarUrl?:string; extraPhotos:string[]; bio:string; status:Status; gender:Gender;
  sports: ProfileSport[]; availability: Availability; location:string; radiusKm:number; club:string;
}} UserProfile */
/** @typedef {{id:string; name:string; avatarUrl:string; sports: SportKey[]; age:number; bio:string; ratePerHour:number; club:string; location:string;}} CoachProfile */
/** @typedef {{fromUserId:string; toUserId:string; text:string; ts:number}} ChatMessage */
/** @typedef {{id:string; name:string; imageUrl:string; location:string; infrastructures:string[]; siteUrl?:string}} ClubProfile */

// ---------- Mock Users ----------
/** @type {UserProfile[]} */
const MOCK_USERS = [
  {
    id: "u1",
    pseudo: "WaPadel",
    password: "demo",
    avatarUrl:
      "https://images.unsplash.com/photo-1549068106-b024baf5062d?w=800",
    extraPhotos: [
      "https://images.unsplash.com/photo-1543975200-8e313fb04f81?w=800",
      "https://images.unsplash.com/photo-1521417531039-94e3670a2e90?w=800",
    ],
    bio: "Padel & yoga lover. Disponible le soir.",
    status: "Célibataire",
    gender: "Homme",
    sports: [
      { sport: "Padel", level: "Intermédiaire" },
      { sport: "Yoga", level: "Avancé" },
    ],
    availability: { days: ["Mar", "Jeu", "Sam"], slots: ["17:00-20:00"] },
    location: "Grand Baie",
    radiusKm: 15,
    club: "RM Club Forback",
  },
  {
    id: "u2",
    pseudo: "MaxRunner",
    password: "demo",
    avatarUrl:
      "https://images.unsplash.com/photo-1519861155730-9d0f7a4d38b6?w=800",
    extraPhotos: [
      "https://images.unsplash.com/photo-1546484959-f9a53db509b6?w=800",
      "https://images.unsplash.com/photo-1520975916090-3105956dac38?w=800",
    ],
    bio: "Course à pied & musculation. Dispo matin.",
    status: "",
    gender: "Homme",
    sports: [
      { sport: "Course à pied", level: "Avancé" },
      { sport: "Musculation", level: "Intermédiaire" },
    ],
    availability: { days: ["Lun", "Mer", "Ven"], slots: ["07:00-09:00"] },
    location: "Pereybère",
    radiusKm: 20,
    club: "Fit Lab Gym",
  },
  {
    id: "u3",
    pseudo: "ZoePadel",
    password: "demo",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800",
    extraPhotos: [
      "https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=800",
    ],
    bio: "Toujours partante pour un double.",
    status: "Célibataire",
    gender: "Femme",
    sports: [
      { sport: "Padel", level: "Compétition" },
      { sport: "Tennis", level: "Intermédiaire" },
    ],
    availability: { days: ["Mar", "Ven", "Dim"], slots: ["20:00-22:00"] },
    location: "Grand Baie",
    radiusKm: 10,
    club: "Tennis Club Labourdonnais",
  },
];

/** @type {CoachProfile[]} */
const MOCK_COACHS = [
  {
    id: "c1",
    name: "Alex Coach",
    avatarUrl:
      "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=800",
    sports: ["Padel", "Tennis"],
    age: 32,
    bio: "Entraîneur diplômé, séances dynamiques.",
    ratePerHour: 1200,
    club: "RM Club Forback",
    location: "Grand Baie",
  },
  {
    id: "c2",
    name: "Priya Wellness",
    avatarUrl: "https://images.unsplash.com/photo-1552196563-55cd4e45efb3?w=1600",
    sports: ["Yoga", "Pilate"],
    age: 28,
    bio: "Souplesse & respiration guidée.",
    ratePerHour: 900,
    club: "Zen Yoga Studio",
    location: "Pereybère",
  },
];

// ---------- Club Profiles (for the new Club page) ----------
const CLUB_RM_SHARED_IMG = "https://images.unsplash.com/photo-1697036120726-2f2b423f8a23?w=1600"; // padel court img
/** @type {Record<string, ClubProfile>} */
const CLUB_PROFILES = {
  "RM Club Tamarin": {
    id: "cl1",
    name: "RM Club Tamarin",
    imageUrl: CLUB_RM_SHARED_IMG,
    location: "Tamarin",
    infrastructures: ["4 courts de padel (2 indoor)", "Club-house", "Douches & vestiaires"],
    siteUrl: "https://rmclub.tamarin.example",
  },
  "RM Club Forback": {
    id: "cl2",
    name: "RM Club Forback",
    imageUrl: CLUB_RM_SHARED_IMG, // même photo que RM Club Tamarin (demandé)
    location: "Forback",
    infrastructures: ["3 courts de padel", "Bar à smoothies", "Parking sécurisé"],
    siteUrl: "https://rmclub.forback.example",
  },
  "Tennis Club Labourdonnais": {
    id: "cl3",
    name: "Tennis Club Labourdonnais",
    imageUrl: "https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=1600",
    location: "Mapou",
    infrastructures: ["6 courts de tennis", "Proshop", "Éclairage nocturne"],
    siteUrl: "https://tcl.example",
  },
  "CrossFit Nord": {
    id: "cl4",
    name: "CrossFit Nord",
    imageUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1600",
    location: "Grand Baie",
    infrastructures: ["Zone WOD", "Haltéro", "Mobilité"],
    siteUrl: "https://crossfitnord.example",
  },
  "Isla padel": {
    id: "cl5",
    name: "Isla padel",
    imageUrl: CLUB_RM_SHARED_IMG,
    location: "Pereybère",
    infrastructures: ["2 courts padel", "Location raquettes", "Coaching"],
    siteUrl: "https://isla-padel.example",
  },
  "Ennoia": {
    id: "cl6",
    name: "Ennoia",
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1600",
    location: "Grand Baie",
    infrastructures: ["Wellness", "Spa", "Cours soft"],
    siteUrl: "https://ennoia.example",
  },
  "Zen Yoga Studio": {
    id: "cl7",
    name: "Zen Yoga Studio",
    imageUrl: "https://images.unsplash.com/photo-1518609571773-39b7d303a87a?w=1600",
    location: "Pereybère",
    infrastructures: ["Salle yoga", "Méditation guidée", "Vestiaires"],
    siteUrl: "https://zenyoga.example",
  },
  "Fit Lab Gym": {
    id: "cl8",
    name: "Fit Lab Gym",
    imageUrl: "https://images.unsplash.com/photo-1558611848-73f7eb4001a1?w=1600",
    location: "Pereybère",
    infrastructures: ["Musculation", "Cardio", "Cours collectifs"],
    siteUrl: "https://fitlab.example",
  },
  "Squash Arena": {
    id: "cl9",
    name: "Squash Arena",
    imageUrl: "https://images.unsplash.com/photo-1604608247107-3d57a41f4aa5?w=1600",
    location: "Port Louis",
    infrastructures: ["3 courts squash", "Douches", "Proshop"],
    siteUrl: "https://squash-arena.example",
  },
};

// ---------- Helpers ----------
function cn(...xs) { return xs.filter(Boolean).join(" "); }
function withinRadius(userLoc, targetLoc, radiusKm) {
  if (!userLoc || !targetLoc) return true;
  if (userLoc === targetLoc) return true;
  return radiusKm >= 15; // simple mock rule
}
function nowMs() { return Date.now(); }

// ---------- Seed data for Friends/Matches testing ----------
const INITIAL_FRIENDS = { u1: new Set(["u2", "u3"]), u2: new Set(["u1"]), u3: new Set(["u1"]) };
const INITIAL_MUTUALS = { u1: new Set(["u2"]), u2: new Set(["u1"]) };
/** @type {ChatMessage[]} */
const INITIAL_MESSAGES = [
  { fromUserId: "u2", toUserId: "u1", text: "Salut ! On cale un padel ce soir ?", ts: Date.now() - 5 * 60 * 1000 },
  { fromUserId: "u3", toUserId: "u1", text: "Coucou ! Partante pour un padel demain ?", ts: Date.now() - 10 * 60 * 1000 },
];
/** @type {FeedPost[]} */
const INITIAL_FEED_POSTS = [
  {
    id: `p${Math.random().toString(36).slice(2, 8)}`,
    userId: "u2",
    text: "Sortie running 10k au lever du soleil – qui veut se joindre ?",
    image: "https://images.unsplash.com/photo-1549576490-b0b4831ef60a?w=1200",
    ts: Date.now() - 60 * 60 * 1000,
  },
  {
    id: `p${Math.random().toString(36).slice(2, 8)}`,
    userId: "u3",
    text: "Double de padel ce soir 20h, niveau inter/compét – il nous manque une joueuse !",
    image: "https://images.unsplash.com/photo-1697036120726-2f2b423f8a23?w=1200",
    ts: Date.now() - 2 * 60 * 60 * 1000,
  },
];

// ---------- App ----------
/** @typedef {"home"|"profil"|"feed"|"findme"|"friends"|"chat"|"coach"|"club"} Page */

// Fixed homepage background (women doing yoga)
const HOME_BG_YOGA = "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=800";
// Background for authenticated pages (padel court image)
const AUTH_BG = "https://vosplans.fr/wp-content/uploads/2024/11/Autorisation-pour-construire-un-terrain-de-tennis-ou-de-padel-VOSPLANS.webp";

export default function FitMeApp() {
  /** @type {[Page, Function]} */
  const [page, setPage] = useState("home");

  // Sanity checks (basic runtime tests)
  useEffect(() => {
    console.assert(Array.isArray(CLUBS) && CLUBS.length > 0, "CLUBS should be a non-empty array");
    console.assert(CLUBS.includes("RM Club Tamarin"), 'CLUBS should include "RM Club Tamarin"');
    console.assert(ALL_SPORTS.every((s) => typeof s === "string"), "ALL_SPORTS must be strings");
    // Added tests to prevent future typos in mocks
    console.assert(Array.isArray(MOCK_COACHS) && MOCK_COACHS.length >= 2, "MOCK_COACHS must contain coaches");
    console.assert(MOCK_COACHS.every((c) => c && c.id && c.name && typeof c.avatarUrl === "string"), "Each coach must have id, name, avatarUrl");
    console.assert(MOCK_USERS.every((u) => typeof u.pseudo === "string" && typeof u.password === "string"), "Users must have pseudo & password strings");
  }, []);

  // Auth
  const [loginPseudo, setLoginPseudo] = useState("");
  const [loginPwd, setLoginPwd] = useState("");
  const [showPseudo, setShowPseudo] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  /** @type {[UserProfile|null, Function]} */
  const [currentUser, setCurrentUser] = useState(null);

  // Data stores (in-memory)
  /** @type {[UserProfile[], Function]} */
  const [users, setUsers] = useState(MOCK_USERS);
  /** @type {[CoachProfile[], Function]} */
  const [coaches] = useState(MOCK_COACHS);
  const [likes, setLikes] = useState({}); // userId -> set of liked userIds
  const [mutuals, setMutuals] = useState(INITIAL_MUTUALS); // userId -> set of match userIds
  const [friends, setFriends] = useState(INITIAL_FRIENDS); // userId -> set of friendIds
  /** @type {[ChatMessage[], Function]} */
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  /** @type {[FeedPost[], Function]} */
  const [feedPosts, setFeedPosts] = useState(INITIAL_FEED_POSTS);
  const [pendingHearts, setPendingHearts] = useState({}); // notifications counter for FindME
  const [selectedChatId, setSelectedChatId] = useState(null);

  // helpers
  useEffect(() => {
    console.assert(Array.isArray(feedPosts), "feedPosts should be an array");
  }, [feedPosts]);

  function addToMapSet(map, key, val) {
    const next = { ...map };
    const set = new Set(next[key] ?? []);
    set.add(val);
    next[key] = set;
    return next;
  }

  // ---------- Auth ----------
  function handleLogin() {
    const found = users.find((u) => u.pseudo.toLowerCase() === loginPseudo.trim().toLowerCase());
    if (found) {
      if (found.password === loginPwd) {
        setCurrentUser(found);
        setPage("feed");
      } else {
        alert("Mot de passe incorrect.");
      }
      return;
    }

    if (!loginPseudo || !loginPwd) {
      alert("Renseigne un pseudo et un mot de passe.");
      return;
    }

    /** @type {UserProfile} */
    const fresh = {
      id: `u${Math.random().toString(36).slice(2, 8)}`,
      pseudo: loginPseudo.trim(),
      password: loginPwd,
      avatarUrl: "",
      extraPhotos: [],
      bio: "",
      status: "",
      gender: "Homme",
      sports: [],
      availability: { days: [], slots: [] },
      location: "Grand Baie",
      radiusKm: 10,
      club: CLUBS[0],
    };
    const nextUsers = [fresh, ...users];
    setUsers(nextUsers);
    setCurrentUser(fresh);
    setPage("profil");
  }

  function handleLogout() {
    setCurrentUser(null);
    setPage("home");
  }

  // ---------- Derived ----------
  const candidateProfiles = useMemo(() => {
    if (!currentUser) return [];
    return users
      .filter((u) => u.id !== currentUser.id)
      .filter((u) => withinRadius(currentUser.location, u.location, currentUser.radiusKm))
      .filter((u) => {
        if (currentUser.sports.length === 0) return true;
        const mySports = new Set(currentUser.sports.map((s) => s.sport));
        return u.sports.some((s) => mySports.has(s.sport));
      });
  }, [users, currentUser]);

  const myLikes = likes[currentUser?.id ?? ""] ?? new Set();
  const myMutuals = mutuals[currentUser?.id ?? ""] ?? new Set();
  const myFriends = friends[currentUser?.id ?? ""] ?? new Set();

  // ---------- Actions ----------
  function likeUser(targetId) {
    if (!currentUser) return;
    setLikes((prev) => addToMapSet(prev, currentUser.id, targetId));
    const targetLikes = likes[targetId] ?? new Set();
    const isMutual = targetLikes.has(currentUser.id);
    if (isMutual) {
      setMutuals((prev) => addToMapSet(addToMapSet(prev, currentUser.id, targetId), targetId, currentUser.id));
      setFriends((prev) => addToMapSet(addToMapSet(prev, currentUser.id, targetId), targetId, currentUser.id));
      setMessages((prev) => [
        ...prev,
        { fromUserId: currentUser.id, toUserId: targetId, text: "Hey! Match réussi, on se planifie une session?", ts: nowMs() },
      ]);
    } else {
      setPendingHearts((prev) => ({ ...prev, [targetId]: (prev[targetId] ?? 0) + 1 }));
    }
  }
  function passUser() { /* no-op in demo */ }
  function openChatWith(uid) {
    setSelectedChatId(uid);
    setPage("chat");
  }

  // ---------- UI Atoms ----------
  function TopBar() {
    if (!currentUser) return null;
    const heartCount = pendingHearts[currentUser.id] ?? 0;
    return (
      <div className="sticky top-0 z-50 w-full flex items-center justify-between px-4 py-3 bg-white/70 backdrop-blur border-b">
        <div className="flex gap-2 flex-wrap">
          <NavBtn active={page === "profil"} onClick={() => setPage("profil")}>Profil</NavBtn>
          <NavBtn active={page === "feed"} onClick={() => setPage("feed")}>Fil d'actualité</NavBtn>
          <NavBtn active={page === "findme"} onClick={() => setPage("findme")}>
            <span className="inline-flex items-center gap-2">FindME{heartCount > 0 && <span title="Nouveaux likes" className="text-pink-600">❤{heartCount}</span>}</span>
          </NavBtn>
          <NavBtn active={page === "friends"} onClick={() => setPage("friends")}>FitFriends</NavBtn>
          <NavBtn active={page === "chat"} onClick={() => setPage("chat")}>ChatMe</NavBtn>
          <NavBtn active={page === "coach"} onClick={() => setPage("coach")}>Coach</NavBtn>
          {/* New Club button placed between Coach and Déconnexion */}
          <NavBtn active={page === "club"} onClick={() => setPage("club")}>Club</NavBtn>
          <button onClick={handleLogout} className="px-3 py-2 rounded-xl bg-neutral-200 hover:bg-neutral-300 text-neutral-800">Déconnexion</button>
        </div>
        <div className="flex items-center gap-3">
          {currentUser.avatarUrl ? (
            <img src={currentUser.avatarUrl} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-neutral-300 grid place-items-center text-neutral-700">{currentUser.pseudo[0]?.toUpperCase() ?? "?"}</div>
          )}
          <span className="font-semibold">{currentUser.pseudo}</span>
        </div>
      </div>
    );
  }

  function NavBtn({ active, onClick, children }) {
    return (
      <button
        onClick={onClick}
        className={cn(
          "px-3 py-2 rounded-xl text-sm",
          active ? "bg-black text-white" : "bg-neutral-100 hover:bg-neutral-200"
        )}
      >
        {children}
      </button>
    );
  }

  // ---------- Pages ----------
  function HomePage() {
    return (
      <div className="relative min-h-[92vh] grid">
        <img src={HOME_BG_YOGA} alt="padel background" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/[.35]" />
        <div className="relative z-10 grid place-items-center p-6">
          <div className="max-w-lg w-full bg-white/50 backdrop-blur rounded-2xl shadow-xl p-6">
            <h1 className="text-3xl font-extrabold mb-1">FitMe</h1>
            <p className="text-sm text-neutral-600 mb-6">Connecte-toi pour retrouver tes partenaires de sport.</p>
            <div className="grid gap-3">
              <label className="text-sm">Pseudo</label>
              <div className="relative">
                <StableInput
                  id="login-pseudo"
                  type={showPseudo ? "text" : "password"}
                  value={loginPseudo}
                  onChange={(v) => setLoginPseudo(v)}
                  placeholder="Ton pseudo"
                  autoComplete="username"
                  className="px-3 py-2 rounded-xl border w-full"
                />
                <EyeButton
                  onClick={() => setShowPseudo((v) => !v)}
                  label={showPseudo ? "Masquer le pseudo" : "Afficher le pseudo"}
                />
              </div>

              <label className="text-sm mt-2">Mot de passe</label>
              <div className="relative">
                <StableInput
                  id="login-pwd"
                  type={showPwd ? "text" : "password"}
                  value={loginPwd}
                  onChange={(v) => setLoginPwd(v)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="px-3 py-2 rounded-xl border w-full"
                />
                <EyeButton
                  onClick={() => setShowPwd((v) => !v)}
                  label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                />
              </div>

              <button onClick={handleLogin} className="mt-4 w-full py-3 rounded-xl bg-black text-white font-semibold">
                Se connecter
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function ProfilePage() {
    if (!currentUser) return null;

    const avatarFileRef = React.useRef(null);
    const extraFileRefs = React.useRef([]);

    function update(key, val) {
      const next = { ...currentUser, [key]: val };
      setCurrentUser(next);
      setUsers((prev) => prev.map((u) => (u.id === next.id ? next : u)));
    }

    function toggleSport(s) {
      const exists = currentUser.sports.find((x) => x.sport === s);
      let nextSports;
      if (exists) {
        nextSports = currentUser.sports.filter((x) => x.sport !== s);
      } else {
        nextSports = [...currentUser.sports, { sport: s, level: "Débutant" }];
      }
      update("sports", nextSports);
    }

    function setSportLevel(s, lvl) {
      const next = currentUser.sports.map((x) => (x.sport === s ? { ...x, level: lvl } : x));
      update("sports", next);
    }

    function toggleDay(d) {
      const set = new Set(currentUser.availability.days);
      set.has(d) ? set.delete(d) : set.add(d);
      update("availability", { ...currentUser.availability, days: [...set] });
    }

    function toggleSlot(s) {
      const set = new Set(currentUser.availability.slots);
      set.has(s) ? set.delete(s) : set.add(s);
      update("availability", { ...currentUser.availability, slots: [...set] });
    }

    function setExtraPhoto(idx, url) {
      const arr = [...currentUser.extraPhotos];
      arr[idx] = url;
      update("extraPhotos", arr.filter(Boolean).slice(0, 3));
    }

    return (
      <div className="max-w-5xl mx-auto p-4 grid gap-6">
        <h2 className="text-2xl font-extrabold text-white drop-shadow-md">Mon profil</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white/95 rounded-2xl p-4 shadow">
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => avatarFileRef.current?.click()} className="relative group">
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} className="w-20 h-20 rounded-2xl object-cover" />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-neutral-200 grid place-items-center">{currentUser.pseudo[0]?.toUpperCase()}</div>
                )}
                <span className="absolute inset-0 rounded-2xl hidden group-hover:grid place-items-center bg-black/40 text-white text-xs">Changer</span>
              </button>
              <input
                ref={avatarFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => update("avatarUrl", String(reader.result || ""));
                  reader.readAsDataURL(f);
                  e.target.value = "";
                }}
              />
            </div>
            <div className="mt-4 grid gap-2">
              <label className="text-sm">Bio (100 caractères max)</label>
              <textarea maxLength={100} rows={2} className="w-full px-3 py-2 rounded-xl border" value={currentUser.bio} onChange={(e) => update("bio", e.target.value)} placeholder="Parle brièvement de toi" />
              <div className="text-right text-xs text-neutral-500">{currentUser.bio.length}/100</div>
            </div>
            <div className="mt-4 grid gap-3">
              <label className="text-sm">Situation amoureuse</label>
              <select className="px-3 py-2 rounded-xl border" value={currentUser.status} onChange={(e) => update("status", e.target.value)}>
                <option value="">(non renseigné)</option>
                <option>En couple</option>
                <option>Célibataire</option>
              </select>
              <label className="text-sm">Sexe</label>
              <select className="px-3 py-2 rounded-xl border" value={currentUser.gender} onChange={(e) => update("gender", e.target.value)}>
                <option>Homme</option>
                <option>Femme</option>
                <option>Non binaire</option>
              </select>
            </div>
          </div>

          <div className="bg-white/95 rounded-2xl p-4 shadow md:col-span-2">
            <h3 className="font-semibold mb-2">Photos supplémentaires (3 max)</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="relative group rounded-xl overflow-hidden border h-32 bg-neutral-50">
                  {currentUser.extraPhotos[i] ? (
                    <img src={currentUser.extraPhotos[i]} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-sm text-neutral-500">+ Ajouter</div>
                  )}
                  <button
                    type="button"
                    aria-label={`Choisir la photo ${i + 1}`}
                    className="absolute inset-0"
                    onClick={() => extraFileRefs.current[i]?.click()}
                  />
                  <input
                    ref={(el) => (extraFileRefs.current[i] = el)}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => setExtraPhoto(i, String(reader.result || ""));
                      reader.readAsDataURL(f);
                      e.target.value = "";
                    }}
                  />
                </div>
              ))}
            </div>
            <h3 className="font-semibold mt-6 mb-2">Sports & niveaux</h3>
            <div className="flex flex-wrap gap-2">
              {ALL_SPORTS.map((s) => {
                const on = !!currentUser.sports.find((x) => x.sport === s);
                return (
                  <button key={s} onClick={() => toggleSport(s)} className={cn("px-3 py-1 rounded-full border text-sm", on ? "bg-black text-white" : "bg-white hover:bg-neutral-100")}>{s}</button>
                );
              })}
            </div>
            {currentUser.sports.length > 0 && (
              <div className="mt-3 grid gap-2">
                {currentUser.sports.map((ps) => (
                  <div key={ps.sport} className="flex items-center gap-3">
                    <div className="w-36 text-sm">{ps.sport}</div>
                    <select className="px-3 py-2 rounded-xl border" value={ps.level} onChange={(e) => setSportLevel(ps.sport, e.target.value)}>
                      {LEVELS.map((lv) => (
                        <option key={lv}>{lv}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            <h3 className="font-semibold mt-6 mb-2">Disponibilités</h3>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button key={d} onClick={() => toggleDay(d)} className={cn("px-3 py-1 rounded-full border text-sm", currentUser.availability.days.includes(d) ? "bg-black text-white" : "bg-white hover:bg-neutral-100")}>{d}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {TIME_SLOTS.map((s) => (
                <button key={s} onClick={() => toggleSlot(s)} className={cn("px-3 py-1 rounded-full border text-sm", currentUser.availability.slots.includes(s) ? "bg-black text-white" : "bg-white hover:bg-neutral-100")}>{s}</button>
              ))}
            </div>

            <h3 className="font-semibold mt-6 mb-2">Localisation & recherche</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="grid gap-1">
                <label className="text-sm">Ville:</label>
                <input className="px-3 py-2 rounded-xl border w-[70%]" value={currentUser.location} onChange={(e) => update("location", e.target.value)} placeholder="Ville / quartier" />
              </div>
              <div className="grid gap-1">
                <label className="text-sm">Nb de Km autour</label>
                <input type="number" min={1} max={100} className="px-3 py-2 rounded-xl border" value={currentUser.radiusKm} onChange={(e) => update("radiusKm", Number(e.target.value))} placeholder="Rayon (km)" />
              </div>
              <div className="grid gap-1">
                <label className="text-sm">Mon Club</label>
                <select className="px-3 py-2 rounded-xl border w-[70%]" value={currentUser.club} onChange={(e) => update("club", e.target.value)}>
                  {CLUBS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function FeedPage() {
    if (!currentUser) return null;
    const myId = currentUser.id;

    function publish(text, image) {
      const p = { id: `p${Math.random().toString(36).slice(2, 8)}`, userId: myId, text, image, ts: nowMs() };
      setFeedPosts((prev) => [p, ...prev]);
    }

    const [text, setText] = useState("");
    const [img, setImg] = useState("");

    return (
      <div className="max-w-3xl mx-auto p-4 grid gap-4">
        <h2 className="text-2xl font-extrabold text-white drop-shadow-md">Quoi de neuf ?</h2>
        <div className="bg-white/95 p-4 rounded-2xl shadow grid gap-2">
          <textarea className="w-full px-3 py-2 rounded-xl border" rows={2} placeholder="Partage ton entraînement..." value={text} onChange={(e) => setText(e.target.value)} />
          <input className="px-3 py-2 rounded-xl border" placeholder="URL image (optionnel)" value={img} onChange={(e) => setImg(e.target.value)} />
          <div className="flex justify-end">
            <button className="px-4 py-2 rounded-xl bg-black text-white" onClick={() => { if (text.trim()) { publish(text.trim(), img || undefined); setText(""); setImg(""); } }}>Publier</button>
          </div>
        </div>

        {[...feedPosts].sort((a, b) => b.ts - a.ts).map((p) => {
          const author = users.find((u) => u.id === p.userId);
          return (
            <div key={p.id} className="bg-white/95 rounded-2xl shadow overflow-hidden">
              <div className="p-4 flex items-center gap-3">
                {author?.avatarUrl ? (
                  <img src={author.avatarUrl} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-neutral-200 grid place-items-center">{author?.pseudo?.[0]}</div>
                )}
                <div className="font-semibold">{author?.pseudo}</div>
                <div className="ml-auto text-xs text-neutral-500">{new Date(p.ts).toLocaleString()}</div>
              </div>
              {p.image && <img src={p.image} className="w-full max-h-[420px] object-cover" />}
              <div className="p-4">{p.text}</div>
            </div>
          );
        })}
      </div>
    );
  }

  function FindMePage() {
    if (!currentUser) return null;

    useEffect(() => { setPendingHearts((prev) => ({ ...prev, [currentUser.id]: 0 })); }, [currentUser.id]);

    useEffect(() => {
      function onKey(e) { if (e.key === 'Escape') setPage('feed'); }
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, []);

    const [idx, setIdx] = useState(0);
    const list = candidateProfiles;
    const card = list[idx];

    if (!card) {
      return <div className="max-w-xl mx-auto p-4 text-center text-neutral-600">Aucun profil ne correspond à tes critères pour le moment.</div>;
    }

    const overlapSports = new Set(currentUser.sports.map((s) => s.sport));

    return (
      <div className="grid place-items-center p-4">
        {/* Local nav to exit FindME quickly */}
        <div className="w-full max-w-xl mb-3 flex items-center justify-between">
          <button onClick={() => setPage('feed')} className="px-3 py-2 rounded-xl border bg-white hover:bg-neutral-100">← Retour au fil</button>
          <div className="flex gap-2">
            <button onClick={() => setPage('friends')} className="px-3 py-2 rounded-xl border bg-white hover:bg-neutral-100">Mes FitFriends</button>
          </div>
        </div>
        <div className="w-full max-w-xl bg-white/95 rounded-2xl shadow overflow-hidden">
          {card.avatarUrl && <img src={card.avatarUrl} className="w-full h-72 object-cover" />} 
          <div className="p-4 grid gap-2">
            <div className="flex items-center gap-3">
              <div className="text-xl font-bold">{card.pseudo}</div>
              <span className="text-xs px-2 py-1 rounded-full bg-neutral-100 border">{card.location}</span>
            </div>
            <div className="text-sm text-neutral-600">{card.bio}</div>
            <div className="flex flex-wrap gap-2 mt-1">
              {card.sports.map((s) => (
                <span key={s.sport} className={cn("text-xs px-2 py-1 rounded-full border", overlapSports.has(s.sport) ? "bg-black text-white" : "bg-white")}>{s.sport} · {s.level}</span>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-3">
              <button onClick={() => { passUser(); setIdx((i) => (i + 1) % list.length); }} className="flex-1 py-3 rounded-xl border bg-white hover:bg-neutral-100 font-semibold">NoFit</button>
              <button onClick={() => { likeUser(card.id); setIdx((i) => (i + 1) % list.length); }} className="flex-1 py-3 rounded-xl bg-black text-white font-semibold">Fit</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function FriendsPage() {
    if (!currentUser) return null;
    const ids = [...myFriends];
    const list = users.filter((u) => ids.includes(u.id));
    return (
      <div className="max-w-3xl mx-auto p-4 grid gap-3">
        <h3 className="text-xl font-extrabold text-white drop-shadow-md">Mes FitFriends</h3>
        {list.length === 0 && <div className="text-neutral-600">Aucun ami pour l'instant.</div>}
        {list.map((u) => (
          <div key={u.id} className="bg-white/95 rounded-2xl shadow p-4 flex items-center gap-3">
            <img src={u.avatarUrl ?? ""} className="w-12 h-12 rounded-full object-cover" />
            <div className="font-semibold">{u.pseudo}</div>
            <div className="ml-auto flex gap-2">
              <button onClick={() => openChatWith(u.id)} className="px-3 py-2 rounded-xl bg-black text-white">Message</button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  function ChatPage() {
    if (!currentUser) return null;
    const myId = currentUser.id;
    const matchIds = [...myMutuals];
    const matchUsers = users.filter((u) => matchIds.includes(u.id));
    const [activeId, setActiveId] = useState(selectedChatId ?? (matchUsers[0]?.id ?? null));

    useEffect(() => { if (!activeId && matchUsers[0]) setActiveId(matchUsers[0].id); }, [matchUsers.map((u) => u.id).join(","), activeId]);
    useEffect(() => { if (selectedChatId) setActiveId(selectedChatId); }, [selectedChatId]);

    const visibleMsgs = messages.filter((m) => nowMs() - m.ts <= 24 * 60 * 60 * 1000);
    const thread = visibleMsgs.filter((m) => (m.fromUserId === myId && m.toUserId === activeId) || (m.toUserId === myId && m.fromUserId === activeId));

    const [draft, setDraft] = useState("");
    function send() {
      if (!activeId || !draft.trim()) return;
      setMessages((prev) => [...prev, { fromUserId: myId, toUserId: activeId, text: draft.trim(), ts: nowMs() }]);
      setDraft("");
    }

    return (
      <div className="grid md:grid-cols-3 gap-4 p-4 max-w-5xl mx-auto">
        <div className="bg-white/95 rounded-2xl shadow p-3">
          <div className="font-semibold mb-2">FitMatch</div>
          <div className="grid gap-2">
            {matchUsers.map((u) => (
              <button key={u.id} onClick={() => setActiveId(u.id)} className={cn("w-full text-left px-3 py-2 rounded-xl border", activeId === u.id ? "bg-black text-white" : "bg-white hover:bg-neutral-100")}>{u.pseudo}</button>
            ))}
            {matchUsers.length === 0 && <div className="text-neutral-600">Aucun match pour le moment.</div>}
          </div>
        </div>
        <div className="bg-white/95 rounded-2xl shadow p-3 md:col-span-2 flex flex-col">
          <div className="font-semibold mb-2">Chat (messages visibles 24h)</div>
          <div className="flex-1 overflow-auto rounded-xl border p-3 flex flex-col gap-2">
            {thread.map((m, i) => (
              <div key={i} className={cn("max-w-[80%] px-3 py-2 rounded-xl", m.fromUserId === myId ? "self-end bg-black text-white" : "self-start bg-neutral-100")}>{m.text}</div>
            ))}
            {thread.length === 0 && <div className="text-neutral-500">Dis bonjour 👋</div>}
          </div>
          <div className="mt-3 flex gap-2">
            <input className="flex-1 px-3 py-2 rounded-xl border" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Écris un message" />
            <button onClick={send} className="px-4 py-2 rounded-xl bg-black text-white">Envoyer</button>
          </div>
        </div>
      </div>
    );
  }

  function CoachPage() {
    if (!currentUser) return null;
    const near = coaches.filter((c) => withinRadius(currentUser.location, c.location, currentUser.radiusKm));
    const [peek, setPeek] = useState(null);

    return (
      <div className="max-w-5xl mx-auto p-4 grid gap-3">
        <h3 className="text-xl font-extrabold text-white drop-shadow-md">Coach près de chez toi</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {near.map((c) => (
            <div key={c.id} className="bg-white/95 rounded-2xl shadow overflow-hidden">
              <img src={c.avatarUrl} className="w-full h-40 object-cover" />
              <div className="p-3">
                <div className="font-semibold">{c.name}</div>
                <div className="text-sm text-neutral-600">{c.sports.join(" · ")}</div>
                <button onClick={() => setPeek(c)} className="mt-2 px-3 py-2 rounded-xl bg-black text-white w-full">Voir le profil</button>
              </div>
            </div>
          ))}
        </div>

        {peek && (
          <div className="fixed inset-0 bg-black/50 grid place-items-center p-4" onClick={() => setPeek(null)}>
            <div className="bg-white/95 rounded-2xl shadow max-w-md w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <img src={peek.avatarUrl} className="w-full h-52 object-cover" />
              <div className="p-4 grid gap-2">
                <div className="text-xl font-bold">{peek.name}</div>
                <div className="text-sm">Sports: {peek.sports.join(", ")}</div>
                <div className="text-sm">Âge: {peek.age}</div>
                <div className="text-sm">Bio: {peek.bio}</div>
                <div className="text-sm">Tarif: Rs {peek.ratePerHour}/h</div>
                <div className="text-sm">Club: {peek.club}</div>
                <div className="text-sm">Localisation: {peek.location}</div>
                <div className="mt-2 flex gap-2">
                  <button className="px-3 py-2 rounded-xl border" onClick={() => setPeek(null)}>Fermer</button>
                  <button className="px-3 py-2 rounded-xl bg-black text-white" onClick={() => { setMessages((prev) => [...prev, { fromUserId: currentUser.id, toUserId: peek.id, text: "Bonjour Coach, dispo pour une séance?", ts: nowMs() }]); setPage("chat"); setPeek(null); }}>Envoyer un message</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  function ClubPage() {
    if (!currentUser) return null;
    const [peek, setPeek] = useState(null);

    const list = CLUBS.map((name) => CLUB_PROFILES[name] || {
      id: `unknown-${name}`,
      name,
      imageUrl: "https://images.unsplash.com/photo-1519750783826-e2420f4d687f?w=1600",
      location: "—",
      infrastructures: ["À compléter"],
      siteUrl: undefined,
    });

    return (
      <div className="max-w-5xl mx-auto p-4 grid gap-3">
        <h3 className="text-xl font-extrabold text-white drop-shadow-md">Clubs</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {list.map((cl) => (
            <div key={cl.id} className="bg-white/95 rounded-2xl shadow overflow-hidden">
              <img src={cl.imageUrl} className="w-full h-40 object-cover" />
              <div className="p-3">
                <div className="font-semibold">{cl.name}</div>
                <div className="text-sm text-neutral-600">{cl.location}</div>
                <button onClick={() => setPeek(cl)} className="mt-2 px-3 py-2 rounded-xl bg-black text-white w-full">Voir le profil</button>
              </div>
            </div>
          ))}
        </div>

        {peek && (
          <div className="fixed inset-0 bg-black/50 grid place-items-center p-4" onClick={() => setPeek(null)}>
            <div className="bg-white/95 rounded-2xl shadow max-w-md w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
              <img src={peek.imageUrl} className="w-full h-52 object-cover" />
              <div className="p-4 grid gap-2">
                <div className="text-xl font-bold">{peek.name}</div>
                <div className="text-sm">Lieu: {peek.location}</div>
                <div className="text-sm">Infrastructures:</div>
                <ul className="list-disc list-inside text-sm text-neutral-700">
                  {peek.infrastructures.map((x, i) => (<li key={i}>{x}</li>))}
                </ul>
                <div className="mt-2 flex gap-2">
                  <button className="px-3 py-2 rounded-xl border" onClick={() => setPeek(null)}>Fermer</button>
                  {/* Lien factice */}
                  <button className="px-3 py-2 rounded-xl bg-neutral-900 text-white opacity-80" onClick={() => alert('Lien factice vers le site du club')}>Visiter le site</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------- Shell ----------
  return (
    <div className="relative min-h-screen">
      {/* Authenticated background image (replaces green) */}
      {currentUser && (
        <>
          <img src={AUTH_BG} alt="padel court" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/10" />
        </>
      )}

      <div className="relative z-10">
        {!currentUser && <HomePage />}
        {currentUser && <TopBar />}
        {currentUser && page === "profil" && <ProfilePage />}
        {currentUser && page === "feed" && <FeedPage />}
        {currentUser && page === "findme" && <FindMePage />}
        {currentUser && page === "friends" && <FriendsPage />}
        {currentUser && page === "chat" && <ChatPage />}
        {currentUser && page === "coach" && <CoachPage />}
        {currentUser && page === "club" && <ClubPage />}
      </div>
    </div>
  );
}
