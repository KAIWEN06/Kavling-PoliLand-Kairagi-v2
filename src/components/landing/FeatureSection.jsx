import React, {
  useState,
  useEffect,
} from 'react';

import {
  MapPin,
  ShieldCheck,
  Navigation,
  TrendingUp,
  CheckCircle2,
  Play,
  VideoOff,
  Settings,
  X,
  Save,
  Loader2,
  Upload,
  Video,
  Image as ImageIcon,
} from 'lucide-react';

import { supabase } from '../../config/supabase';

import {
  featureService,
  getYouTubeVideoId,
  getYouTubeThumbnail,
  getYouTubeEmbedUrl,
  isYouTubeUrl,
} from '../../services/featureService';

export default function FeatureSection() {
  // =====================================================
  // DATA
  // =====================================================

  const [videoData, setVideoData] =
    useState(null);

  const [isAdmin, setIsAdmin] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  // =====================================================
  // MODAL
  // =====================================================

  const [isModalOpen, setIsModalOpen] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  // =====================================================
  // VIDEO SOURCE
  // =====================================================

  const [videoSource, setVideoSource] =
    useState('youtube');

  // youtube / upload

  // =====================================================
  // FORM
  // =====================================================

  const [formData, setFormData] =
    useState({
      title: '',
      description: '',
      video_url: '',
      thumbnail_url: '',
    });

  // =====================================================
  // FILE
  // =====================================================

  const [selectedVideoFile, setSelectedVideoFile] =
    useState(null);

  const [selectedThumbnailFile, setSelectedThumbnailFile] =
    useState(null);

  const [videoPreviewUrl, setVideoPreviewUrl] =
    useState('');

  const [thumbnailPreviewUrl, setThumbnailPreviewUrl] =
    useState('');

  // =====================================================
  // MESSAGE
  // =====================================================

  const [message, setMessage] =
    useState({
      text: '',
      type: '',
    });

  // =====================================================
  // VIDEO PLAYER
  // =====================================================

  const [isVideoOpen, setIsVideoOpen] =
    useState(false);

  // =====================================================
  // INITIAL FETCH
  // =====================================================

  useEffect(() => {
    fetchData();

    return () => {
      if (
        videoPreviewUrl &&
        videoPreviewUrl.startsWith('blob:')
      ) {
        URL.revokeObjectURL(videoPreviewUrl);
      }

      if (
        thumbnailPreviewUrl &&
        thumbnailPreviewUrl.startsWith('blob:')
      ) {
        URL.revokeObjectURL(
          thumbnailPreviewUrl
        );
      }
    };
  }, []);

  // =====================================================
  // FETCH DATA
  // =====================================================

  async function fetchData() {
    try {
      setLoading(true);

      // Ambil video
      const data =
        await featureService.getVideo();

      if (data) {
        setVideoData(data);

        setFormData({
          title: data.title || '',
          description:
            data.description || '',
          video_url:
            data.video_url || '',
          thumbnail_url:
            data.thumbnail_url || '',
        });
      }

      // Cek admin
      const {
        data: { session },
      } =
        await supabase.auth.getSession();

      if (session) {
        const { data: profile } =
          await supabase
            .from('profiles')
            .select('role')
            .eq(
              'id',
              session.user.id
            )
            .single();

        if (
          profile &&
          (
            profile.role === 'admin' ||
            profile.role === 'superadmin'
          )
        ) {
          setIsAdmin(true);
        }
      }
    } catch (error) {
      console.error(
        'Gagal mengambil data video:',
        error
      );
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // OPEN MODAL
  // =====================================================

  const handleOpenModal = () => {
    setMessage({
      text: '',
      type: '',
    });

    setSelectedVideoFile(null);
    setSelectedThumbnailFile(null);

    if (videoData) {
      setFormData({
        title:
          videoData.title || '',
        description:
          videoData.description || '',
        video_url:
          videoData.video_url || '',
        thumbnail_url:
          videoData.thumbnail_url || '',
      });

      if (
        isYouTubeUrl(
          videoData.video_url
        )
      ) {
        setVideoSource('youtube');
      } else {
        setVideoSource('upload');
      }

      setVideoPreviewUrl(
        videoData.video_url || ''
      );

      setThumbnailPreviewUrl(
        videoData.thumbnail_url || ''
      );
    } else {
      setFormData({
        title: '',
        description: '',
        video_url: '',
        thumbnail_url: '',
      });

      setVideoSource('youtube');

      setVideoPreviewUrl('');
      setThumbnailPreviewUrl('');
    }

    setIsModalOpen(true);
  };

  // =====================================================
  // CHANGE VIDEO SOURCE
  // =====================================================

  const handleChangeVideoSource = (
    source
  ) => {
    setVideoSource(source);

    setMessage({
      text: '',
      type: '',
    });

    // Jangan langsung menghapus video_url lama
    // supaya saat edit bisa dikembalikan jika perlu

    if (source === 'youtube') {
      setSelectedVideoFile(null);
    }

    if (source === 'upload') {
      setFormData((prev) => ({
        ...prev,
        video_url:
          isYouTubeUrl(prev.video_url)
            ? ''
            : prev.video_url,
      }));
    }
  };

  // =====================================================
  // YOUTUBE URL CHANGE
  // =====================================================

  const handleYouTubeUrlChange = (
    e
  ) => {
    const url = e.target.value;

    setFormData((prev) => ({
      ...prev,
      video_url: url,
    }));

    const thumbnail =
      getYouTubeThumbnail(url);

    if (thumbnail) {
      setThumbnailPreviewUrl(
        thumbnail
      );

      setFormData((prev) => ({
        ...prev,
        video_url: url,
        thumbnail_url: thumbnail,
      }));
    } else {
      setThumbnailPreviewUrl('');
    }
  };

  // =====================================================
  // VIDEO FILE CHANGE
  // =====================================================

  const handleVideoFileChange = (
    e
  ) => {
    const file =
      e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'video/mp4',
      'video/webm',
      'video/ogg',
      'video/quicktime',
    ];

    if (
      !allowedTypes.includes(
        file.type
      )
    ) {
      setMessage({
        text:
          'Format video harus MP4, WEBM, OGG, atau MOV.',
        type: 'error',
      });

      e.target.value = '';
      return;
    }

    const maxSize =
      50 * 1024 * 1024;

    if (file.size > maxSize) {
      setMessage({
        text:
          'Ukuran video maksimal 50 MB.',
        type: 'error',
      });

      e.target.value = '';
      return;
    }

    setSelectedVideoFile(file);

    if (
      videoPreviewUrl &&
      videoPreviewUrl.startsWith(
        'blob:'
      )
    ) {
      URL.revokeObjectURL(
        videoPreviewUrl
      );
    }

    const preview =
      URL.createObjectURL(file);

    setVideoPreviewUrl(preview);

    setMessage({
      text: '',
      type: '',
    });
  };

  // =====================================================
  // THUMBNAIL FILE CHANGE
  // =====================================================

  const handleThumbnailFileChange = (
    e
  ) => {
    const file =
      e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ];

    if (
      !allowedTypes.includes(
        file.type
      )
    ) {
      setMessage({
        text:
          'Thumbnail harus JPG, JPEG, PNG, atau WEBP.',
        type: 'error',
      });

      e.target.value = '';
      return;
    }

    const maxSize =
      5 * 1024 * 1024;

    if (file.size > maxSize) {
      setMessage({
        text:
          'Ukuran thumbnail maksimal 5 MB.',
        type: 'error',
      });

      e.target.value = '';
      return;
    }

    setSelectedThumbnailFile(
      file
    );

    if (
      thumbnailPreviewUrl &&
      thumbnailPreviewUrl.startsWith(
        'blob:'
      )
    ) {
      URL.revokeObjectURL(
        thumbnailPreviewUrl
      );
    }

    const preview =
      URL.createObjectURL(file);

    setThumbnailPreviewUrl(
      preview
    );

    setMessage({
      text: '',
      type: '',
    });
  };

  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (
    e
  ) => {
    e.preventDefault();

    setSaving(true);

    setMessage({
      text: '',
      type: '',
    });

    try {
      if (
        !formData.title.trim()
      ) {
        throw new Error(
          'Judul video wajib diisi.'
        );
      }

      let videoUrl =
        formData.video_url;

      let thumbnailUrl =
        formData.thumbnail_url;

      // =================================================
      // YOUTUBE
      // =================================================

      if (
        videoSource === 'youtube'
      ) {
        if (
          !getYouTubeVideoId(
            formData.video_url
          )
        ) {
          throw new Error(
            'Masukkan URL YouTube yang valid.'
          );
        }

        videoUrl =
          formData.video_url.trim();

        // Otomatis thumbnail YouTube
        if (
          !selectedThumbnailFile
        ) {
          const youtubeThumbnail =
            getYouTubeThumbnail(
              videoUrl
            );

          if (youtubeThumbnail) {
            thumbnailUrl =
              youtubeThumbnail;
          }
        }
      }

      // =================================================
      // UPLOAD VIDEO
      // =================================================

      if (
        videoSource === 'upload'
      ) {
        if (
          !selectedVideoFile &&
          !formData.video_url
        ) {
          throw new Error(
            'Silakan pilih file video terlebih dahulu.'
          );
        }

        if (selectedVideoFile) {
          const uploaded =
            await featureService.uploadVideo(
              selectedVideoFile
            );

          videoUrl =
            uploaded.url;
        }
      }

      // =================================================
      // UPLOAD THUMBNAIL
      // =================================================

      if (
        selectedThumbnailFile
      ) {
        const uploadedThumbnail =
          await featureService.uploadThumbnail(
            selectedThumbnailFile
          );

        thumbnailUrl =
          uploadedThumbnail.url;
      }

      // =================================================
      // UPDATE
      // =================================================

      if (
        videoData &&
        videoData.id
      ) {
        const oldVideoUrl =
          videoData.video_url;

        const oldThumbnailUrl =
          videoData.thumbnail_url;

        await featureService.updateVideo(
          videoData.id,
          {
            title:
              formData.title.trim(),

            description:
              formData.description.trim(),

            video_url:
              videoUrl,

            thumbnail_url:
              thumbnailUrl,

            sort_order:
              videoData.sort_order ??
              0,

            is_active:
              videoData.is_active ??
              true,
          }
        );

        // Hapus video lama kalau diganti
        if (
          selectedVideoFile &&
          oldVideoUrl &&
          oldVideoUrl !== videoUrl
        ) {
          await featureService.deleteVideoFile(
            oldVideoUrl
          );
        }

        // Hapus thumbnail lama kalau diganti
        if (
          selectedThumbnailFile &&
          oldThumbnailUrl &&
          oldThumbnailUrl !==
            thumbnailUrl
        ) {
          await featureService.deleteThumbnailFile(
            oldThumbnailUrl
          );
        }
      }

      // =================================================
      // INSERT
      // =================================================

      else {
        await featureService.createVideo(
          {
            title:
              formData.title.trim(),

            description:
              formData.description.trim(),

            video_url:
              videoUrl,

            thumbnail_url:
              thumbnailUrl,

            sort_order: 0,

            is_active: true,
          }
        );
      }

      // =================================================
      // SUCCESS
      // =================================================

      setMessage({
        text:
          'Video berhasil disimpan!',
        type: 'success',
      });

      setTimeout(async () => {
        setIsModalOpen(false);
        await fetchData();
      }, 1000);
    } catch (error) {
      console.error(error);

      setMessage({
        text:
          'Gagal menyimpan: ' +
          error.message,
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // OPEN VIDEO
  // =====================================================

  const handlePlayVideo = () => {
    if (!videoData?.video_url) {
      return;
    }

    setIsVideoOpen(true);
  };

  // =====================================================
  // CLOSE VIDEO
  // =====================================================

  const handleCloseVideo = () => {
    setIsVideoOpen(false);
  };

  // =====================================================
  // FEATURES
  // =====================================================

  const features = [
    {
      icon: (
        <MapPin className="w-5 h-5 text-emerald-600" />
      ),
      title: 'Lokasi Strategis',
      desc: 'Berlokasi di kawasan berkembang dengan akses mudah ke pusat kota dan fasilitas umum.',
      bgColor: 'bg-emerald-50',
    },

    {
      icon: (
        <ShieldCheck className="w-5 h-5 text-blue-600" />
      ),
      title: 'Legalitas SHM',
      desc: 'Setiap kavling memiliki sertifikat Hak Milik (SHM) yang aman dan terpercaya.',
      bgColor: 'bg-blue-50',
    },

    {
      icon: (
        <Navigation className="w-5 h-5 text-amber-600" />
      ),
      title: 'Akses Mudah',
      desc: 'Jalan lebar, lingkungan nyaman, dan infrastruktur yang terus berkembang.',
      bgColor: 'bg-amber-50',
    },

    {
      icon: (
        <TrendingUp className="w-5 h-5 text-emerald-600" />
      ),
      title: 'Investasi Menguntungkan',
      desc: 'Nilai tanah terus meningkat seiring perkembangan kawasan dan permintaan yang tinggi.',
      bgColor: 'bg-emerald-50',
    },
  ];

  // =====================================================
  // THUMBNAIL
  // =====================================================

  const thumbnail =
    videoData?.thumbnail_url ||
    (isYouTubeUrl(
      videoData?.video_url
    )
      ? getYouTubeThumbnail(
          videoData.video_url
        )
      : null);

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <section
      id="tentang"
      className="py-16 md:py-24 bg-slate-50 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ==========================================
            4 FEATURES
        ========================================== */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {features.map(
            (item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col items-start"
              >
                <div
                  className={`p-3 rounded-xl ${item.bgColor} mb-4`}
                >
                  {item.icon}
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-2">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-500 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            )
          )}
        </div>

        {/* ==========================================
            TENTANG + VIDEO
        ========================================== */}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

          {/* TEXT */}

          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              TENTANG POLILAND
            </span>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Tentang Kami
            </h2>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              PoliLand Kairagi hadir untuk memberikan solusi investasi tanah yang aman, nyaman, dan menguntungkan. Kami berkomitmen untuk menghadirkan kawasan hunian dan investasi terbaik di Manado.
            </p>

            <div className="space-y-2.5 pt-2">

              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />

                <span className="text-xs sm:text-sm text-slate-700 font-medium">
                  Kawasan berkembang dan potensial
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />

                <span className="text-xs sm:text-sm text-slate-700 font-medium">
                  Infrastruktur lengkap dan akses mudah
                </span>
              </div>

            </div>
          </div>

          {/* VIDEO */}

          <div className="lg:col-span-6 relative">

            {/* ADMIN BUTTON */}

            {isAdmin && (
              <div className="absolute -top-3 -right-3 z-20">
                <button
                  onClick={
                    handleOpenModal
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg text-xs font-semibold transition transform hover:scale-105"
                >
                  <Settings className="w-3.5 h-3.5" />

                  {videoData
                    ? 'Ubah Video'
                    : 'Tambah Video'}
                </button>
              </div>
            )}

            {/* VIDEO CARD */}

            <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-video bg-slate-100 border border-slate-200 flex items-center justify-center group">

              {thumbnail ? (
                <>
                  <img
                    src={thumbnail}
                    alt="Thumbnail Video"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  <div className="absolute inset-0 bg-slate-900/30 flex items-center justify-center">

                    <button
                      onClick={
                        handlePlayVideo
                      }
                      className="w-14 h-14 bg-white/90 hover:bg-white text-slate-900 rounded-full flex items-center justify-center shadow-lg transition transform hover:scale-110"
                    >
                      <Play className="w-6 h-6 fill-slate-900 ml-1" />
                    </button>

                  </div>
                </>
              ) : (
                <div className="text-center p-6 space-y-3">

                  <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center mx-auto">
                    <VideoOff className="w-6 h-6" />
                  </div>

                  <p className="text-xs font-semibold text-slate-700">
                    Video Belum Diatur
                  </p>

                </div>
              )}

            </div>
          </div>

        </div>
      </div>

      {/* ==========================================
          VIDEO PLAYER MODAL
      ========================================== */}

      {isVideoOpen &&
        videoData?.video_url && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4">

            <div className="relative w-full max-w-5xl">

              {/* CLOSE */}

              <button
                onClick={
                  handleCloseVideo
                }
                className="absolute -top-12 right-0 text-white hover:text-slate-300"
              >
                <X className="w-7 h-7" />
              </button>

              {/* YOUTUBE */}

              {isYouTubeUrl(
                videoData.video_url
              ) ? (
                <div className="aspect-video bg-black rounded-xl overflow-hidden">

                  <iframe
                    src={getYouTubeEmbedUrl(
                      videoData.video_url
                    )}
                    title={
                      videoData.title
                    }
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />

                </div>
              ) : (
                /* SUPABASE VIDEO */

                <div className="aspect-video bg-black rounded-xl overflow-hidden">

                  <video
                    src={
                      videoData.video_url
                    }
                    controls
                    autoPlay
                    className="w-full h-full"
                  />

                </div>
              )}

            </div>
          </div>
        )}

      {/* ==========================================
          ADMIN MODAL
      ========================================== */}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">

          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">

            {/* HEADER */}

            <div className="flex justify-between items-center border-b pb-4">

              <h2 className="text-sm font-bold text-slate-900">
                Kelola Video Profil Utama
              </h2>

              <button
                onClick={() =>
                  setIsModalOpen(
                    false
                  )
                }
                disabled={saving}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>

            </div>

            {/* MESSAGE */}

            {message.text && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  message.type ===
                  'success'
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                    : 'bg-red-50 text-red-600 border border-red-200'
                }`}
              >
                {message.text}
              </div>
            )}

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* TITLE */}

              <div className="space-y-1.5">

                <label className="text-xs font-semibold text-slate-700">
                  Judul Video
                </label>

                <input
                  type="text"
                  required
                  value={
                    formData.title
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      title:
                        e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Contoh: Profil Perumahan PoliLand"
                />

              </div>

              {/* DESCRIPTION */}

              <div className="space-y-1.5">

                <label className="text-xs font-semibold text-slate-700">
                  Deskripsi
                </label>

                <textarea
                  rows="3"
                  value={
                    formData.description
                  }
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description:
                        e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
                  placeholder="Deskripsi video..."
                />

              </div>

              {/* ==================================
                  SOURCE
              ================================== */}

              <div className="space-y-2">

                <label className="text-xs font-semibold text-slate-700">
                  Sumber Video
                </label>

                <div className="grid grid-cols-2 gap-2">

                  {/* YOUTUBE */}

                  <button
                    type="button"
                    onClick={() =>
                      handleChangeVideoSource(
                        'youtube'
                      )
                    }
                    className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl border text-xs font-semibold transition ${
                      videoSource ===
                      'youtube'
                        ? 'border-red-500 bg-red-50 text-red-600'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    YouTube
                  </button>

                  {/* UPLOAD */}

                  <button
                    type="button"
                    onClick={() =>
                      handleChangeVideoSource(
                        'upload'
                      )
                    }
                    className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl border text-xs font-semibold transition ${
                      videoSource ===
                      'upload'
                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    Upload
                  </button>

                </div>
              </div>

              {/* ==================================
                  YOUTUBE INPUT
              ================================== */}

              {videoSource ===
                'youtube' && (
                <div className="space-y-2">

                  <label className="text-xs font-semibold text-slate-700">
                    Link YouTube
                  </label>

                  <input
                    type="url"
                    value={
                      formData.video_url
                    }
                    onChange={
                      handleYouTubeUrlChange
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20"
                    placeholder="https://www.youtube.com/watch?v=..."
                  />

                  {formData.video_url &&
                    getYouTubeVideoId(
                      formData.video_url
                    ) && (
                      <div className="text-[10px] text-emerald-600 font-semibold">
                        URL YouTube valid
                      </div>
                    )}

                </div>
              )}

              {/* ==================================
                  UPLOAD VIDEO
              ================================== */}

              {videoSource ===
                'upload' && (
                <div className="space-y-2">

                  <label className="text-xs font-semibold text-slate-700">
                    File Video
                  </label>

                  <label
                    htmlFor="feature-video"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 hover:border-blue-300 transition"
                  >

                    <Video className="w-7 h-7 text-slate-400 mb-2" />

                    <span className="text-xs font-semibold text-slate-600 text-center px-4 truncate max-w-full">
                      {selectedVideoFile
                        ? selectedVideoFile.name
                        : 'Klik untuk memilih video'}
                    </span>

                    <span className="text-[10px] text-slate-400 mt-1">
                      MP4, WEBM, OGG, MOV • Maks. 50 MB
                    </span>

                    <input
                      id="feature-video"
                      type="file"
                      accept="video/mp4,video/webm,video/ogg,video/quicktime"
                      onChange={
                        handleVideoFileChange
                      }
                      className="hidden"
                    />

                  </label>

                  {selectedVideoFile && (
                    <p className="text-[10px] text-slate-400">
                      {(
                        selectedVideoFile.size /
                        1024 /
                        1024
                      ).toFixed(2)}{' '}
                      MB
                    </p>
                  )}

                </div>
              )}

              {/* ==================================
                  THUMBNAIL
              ================================== */}

              <div className="space-y-2">

                <label className="text-xs font-semibold text-slate-700">
                  Thumbnail
                </label>

                <label
                  htmlFor="feature-thumbnail"
                  className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 hover:border-blue-300 transition"
                >

                  <ImageIcon className="w-6 h-6 text-slate-400 mb-2" />

                  <span className="text-xs font-semibold text-slate-600">
                    {selectedThumbnailFile
                      ? selectedThumbnailFile.name
                      : 'Upload thumbnail opsional'}
                  </span>

                  <span className="text-[10px] text-slate-400 mt-1">
                    JPG, PNG, WEBP • Maks. 5 MB
                  </span>

                  <input
                    id="feature-thumbnail"
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={
                      handleThumbnailFileChange
                    }
                    className="hidden"
                  />

                </label>

                {/* THUMBNAIL PREVIEW */}

                {thumbnailPreviewUrl && (
                  <div className="rounded-xl overflow-hidden border border-slate-200">

                    <img
                      src={
                        thumbnailPreviewUrl
                      }
                      alt="Preview Thumbnail"
                      className="w-full h-40 object-cover"
                    />

                  </div>
                )}

              </div>

              {/* ==================================
                  BUTTON
              ================================== */}

              <div className="flex justify-end gap-2 pt-4 border-t">

                <button
                  type="button"
                  onClick={() =>
                    setIsModalOpen(
                      false
                    )
                  }
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg transition disabled:opacity-50"
                >

                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Simpan
                    </>
                  )}

                </button>

              </div>

            </form>
          </div>
        </div>
      )}
    </section>
  );
}