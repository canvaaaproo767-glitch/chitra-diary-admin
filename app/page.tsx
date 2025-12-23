"use client";
import { useState, useEffect } from 'react';
import { Camera, Trash2, Layout, Star, Grid, RefreshCw, Loader2, Pencil, XCircle, Lock, Heart, Eye, EyeOff } from 'lucide-react';

export default function AdminPage() {
  // --- 🔐 SECURITY SETTINGS ---
  const SECRET_CODE = "loveudadu"; 
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false); // <--- NAYI STATE: Password dikhana hai ya nahi

  // --- EXISTING STATES ---
  const [loading, setLoading] = useState(false);
  const [stories, setStories] = useState<any[]>([]); 
  const [activeTab, setActiveTab] = useState('album');
  
  // Smart URL System
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3000';

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    imageUrl: ''
  });

  // --- AUTH CHECK FUNCTION ---
  const handleLogin = (e: any) => {
    e.preventDefault();
    if (passwordInput === SECRET_CODE) {
      setIsAuthorized(true);
    } else {
      alert("Wrong Password! You are not Chitra! 🕵️‍♀️");
      setPasswordInput("");
    }
  };

  const fetchStories = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/stories`);
      const data = await res.json();
      setStories(data);
    } catch (error) { console.error("Fetch Error:", error); }
  };

  useEffect(() => { 
    if (isAuthorized) {
      fetchStories(); 
    }
  }, [isAuthorized]);

  const handleEditClick = (story: any) => {
    setEditingId(story._id);
    setFormData({
      title: story.title || '',
      description: story.description || '',
      category: story.category || '',
      imageUrl: story.imageUrl || ''
    });
    setActiveTab(story.type || 'album');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({ title: '', description: '', category: '', imageUrl: '' });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    
    const payload = { ...formData, type: activeTab, _id: editingId };
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(`${API_BASE}/api/stories`, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert(editingId ? "Updated Successfully! ✅" : "Published Successfully! 🎉");
        handleCancelEdit();
        fetchStories(); 
      }
    } catch (error) { alert("Connection Error. Check API URL."); }
    setLoading(false);
  };

  const openWidget = () => {
    // @ts-ignore
    if (!window.cloudinary) { alert("Loading... wait 2s"); return; }
    // @ts-ignore
    window.cloudinary.openUploadWidget({
      cloudName: 'dsc9lgrul',
      uploadPreset: 'ml_default',
      sources: ['local', 'url', 'camera'],
    }, (error: any, result: any) => {
      if (!error && result && result.event === "success") {
        setFormData(prev => ({ ...prev, imageUrl: result.info.secure_url }));
      }
    });
  };

  const handleDelete = async (id: string) => {
    if(!confirm("Delete this memory?")) return;
    try {
      await fetch(`${API_BASE}/api/stories?id=${id}`, { method: 'DELETE' });
      fetchStories(); 
    } catch (error) { alert("Failed"); }
  };

  // --- 🔒 LOGIN SCREEN RENDER (WITH EYE ICON) ---
  if (!isAuthorized) {
    return (
      <main className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-4 font-serif text-[#292524]">
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-2xl max-w-md w-full text-center border border-stone-200">
          <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 text-amber-700">
            <Heart size={32} fill="currentColor" />
          </div>
          <h1 className="text-3xl md:text-4xl italic mb-2">Are you Chitra?</h1>
          <p className="text-stone-400 text-sm mb-8 tracking-widest uppercase">Security Check</p>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} // <--- Dynamic Type
                placeholder="Enter Secret Code..." 
                className="w-full text-center border-b-2 border-stone-200 p-3 pr-10 outline-none focus:border-amber-600 text-xl font-sans transition-all placeholder:font-serif placeholder:italic"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoFocus
              />
              {/* EYE BUTTON */}
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-3 text-stone-400 hover:text-amber-600 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <button 
              type="submit" 
              className="w-full bg-[#292524] text-white py-4 rounded-full font-bold uppercase tracking-widest hover:bg-amber-700 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
            >
              Yes, Continue
            </button>
          </form>
          <p className="text-xs text-stone-300 mt-6 italic">Only for the Memory Keeper</p>
        </div>
      </main>
    );
  }

  // --- 🔓 ADMIN DASHBOARD RENDER ---
  return (
    <main className="min-h-screen bg-stone-100 p-4 md:p-6 font-serif text-[#292524]">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        
        {/* LEFT: FORM */}
        <div className="lg:col-span-2 space-y-6">
          <div className={`p-6 md:p-8 rounded-xl shadow-lg border transition-colors ${editingId ? 'bg-amber-50 border-amber-300' : 'bg-white border-stone-200'}`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl md:text-3xl italic flex items-center gap-3">
                <span className={`p-2 rounded-full text-white ${editingId ? 'bg-amber-600' : 'bg-[#292524]'}`}>
                  {editingId ? <Pencil size={20} /> : <Layout size={20} />}
                </span>
                {editingId ? "Edit Memory" : "New Memory"}
              </h2>
              {editingId && (
                <button onClick={handleCancelEdit} className="text-sm flex items-center gap-1 text-red-500 hover:text-red-700 font-bold uppercase tracking-wider">
                  <XCircle size={16}/> Cancel
                </button>
              )}
            </div>

            <div className="flex gap-2 mb-6 bg-white/50 p-1 rounded-lg overflow-x-auto">
              {['cover', 'featured', 'album'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 min-w-[80px] py-3 rounded text-xs md:text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${activeTab === tab ? 'bg-[#A97C50] text-white shadow' : 'text-stone-500 hover:bg-white'}`}>
                  {tab === 'cover' && <Layout size={14}/>}{tab === 'featured' && <Star size={14}/>}{tab === 'album' && <Grid size={14}/>}{tab}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
              {activeTab === 'cover' ? (
                <div className="bg-amber-100 p-4 border border-amber-200 rounded text-amber-900 text-sm">ℹ️ Updates the main background image.</div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input className="border p-3 rounded text-base w-full" placeholder="Title" value={formData.title} onChange={e=>setFormData({...formData, title: e.target.value})} required />
                    <input className="border p-3 rounded text-base w-full" placeholder="Category" value={formData.category} onChange={e=>setFormData({...formData, category: e.target.value})} required />
                  </div>
                  <textarea className="w-full border p-3 rounded h-32 text-base" placeholder="Write the story..." value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})} required />
                </>
              )}
              <button type="button" onClick={openWidget} className={`w-full py-4 rounded border-2 border-dashed flex items-center justify-center gap-2 touch-manipulation ${formData.imageUrl ? 'border-green-500 text-green-600 bg-green-50' : 'border-stone-300'}`}>
                <Camera size={20} /> {formData.imageUrl ? "Photo Ready" : "Upload Photo"}
              </button>
              <button type="submit" disabled={loading || !formData.imageUrl} className={`w-full text-white py-4 rounded font-bold uppercase tracking-widest hover:opacity-90 transition disabled:opacity-50 flex justify-center touch-manipulation shadow-md ${editingId ? 'bg-amber-600' : 'bg-[#292524]'}`}>
                {loading ? <Loader2 className="animate-spin" /> : (editingId ? "Update Memory" : "Publish Memory")}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT: LIST */}
        <div className="lg:col-span-1 order-last lg:order-none">
          <div className="bg-white p-5 rounded-xl shadow-lg border border-stone-200 h-auto lg:h-full lg:max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold uppercase tracking-widest text-stone-600">History</h3>
              <button onClick={fetchStories} className="p-2 hover:bg-stone-100 rounded-full"><RefreshCw size={18}/></button>
            </div>
            <div className="space-y-3">
              {stories.map((story) => (
                <div key={story._id} className={`flex gap-3 items-start border-b border-stone-100 pb-3 p-2 rounded transition-colors ${editingId === story._id ? 'bg-amber-50 border-amber-200' : ''}`}>
                  <img src={story.imageUrl} className="w-14 h-14 object-cover rounded bg-stone-200 shrink-0" alt="img" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${story.type === 'cover' ? 'bg-purple-100 text-purple-700' : story.type === 'featured' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>{story.type || 'album'}</span>
                      <div className="flex gap-1">
                        <button onClick={() => handleEditClick(story)} className="text-blue-400 p-1 hover:text-blue-600 hover:bg-blue-50 rounded"><Pencil size={16}/></button>
                        <button onClick={() => handleDelete(story._id)} className="text-red-400 p-1 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                      </div>
                    </div>
                    <p className="font-bold text-sm truncate mt-1">{story.title || 'Untitled'}</p>
                  </div>
                </div>
              ))}
              {stories.length === 0 && <p className="text-center text-xs text-stone-400">Empty.</p>}
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}