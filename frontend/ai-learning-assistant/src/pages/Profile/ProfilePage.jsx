import React, { useState, useEffect, useRef } from "react";
import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import Spinner from "../../components/common/Spinner";
import authService from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import { User, Mail, Lock, Eye, EyeOff, Camera } from "lucide-react";

const C = {
  cyan: '#00D4FF', violet: '#9B5DE5', white: '#EEF5FF',
  muted: '#6B90A8', border: '#0E2035',
};

const inputStyle = {
  width: '100%', height: '44px', background: 'rgba(4,8,15,0.8)',
  border: '1px solid #0E2035', borderRadius: '10px',
  color: '#EEF5FF', fontSize: '13px', outline: 'none',
  transition: 'border-color 0.2s ease', fontFamily: 'inherit',
  boxSizing: 'border-box',
};

const labelStyle = {
  display: 'block', fontSize: '11px', fontWeight: 700,
  color: C.muted, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px',
};

const FieldIcon = ({ icon: Icon }) => (
  <div style={{
    position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
    color: '#6B90A8', display: 'flex', alignItems: 'center', pointerEvents: 'none',
  }}>
    <Icon size={15} strokeWidth={2} />
  </div>
);

const ProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Account info form
  const [formUsername, setFormUsername] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Avatar
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef(null);

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await authService.getProfile();
        setFormUsername(data.username);
        setFormEmail(data.email);
      } catch (error) {
        toast.error("Failed to fetch profile data.");
        console.error(error);
      } finally {
        setLoading(false);
        setTimeout(() => setMounted(true), 50);
      }
    };
    fetchProfile();
  }, []);

  const profileInfoChanged =
    formUsername !== (user?.username || "") ||
    formEmail !== (user?.email || "");

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!formUsername.trim()) { toast.error("Username cannot be empty."); return; }
    if (!formEmail.trim()) { toast.error("Email cannot be empty."); return; }
    setSavingProfile(true);
    try {
      const res = await authService.updateProfile({ username: formUsername, email: formEmail });
      updateUser(res.data);
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(error.error || error.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Instant local preview
    setAvatarPreview(URL.createObjectURL(file));
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await authService.uploadAvatar(formData);
      updateUser({ profileImage: res.data.profileImage });
      toast.success("Profile picture updated!");
    } catch (error) {
      setAvatarPreview(null);
      toast.error(error.error || error.message || "Failed to upload image.");
    } finally {
      setUploadingAvatar(false);
      // Reset so same file can be selected again
      e.target.value = '';
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) { toast.error("New passwords do not match."); return; }
    if (newPassword.length < 6) { toast.error("New password must be at least 6 characters."); return; }
    setPasswordLoading(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      toast.success("Password changed successfully!");
      setCurrentPassword(""); setNewPassword(""); setConfirmNewPassword("");
    } catch (error) {
      toast.error(error.error || error.message || "Failed to change password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) return <Spinner />;

  const sectionStyle = {
    borderRadius: '16px', padding: '28px',
    background: 'rgba(8,14,26,0.9)', border: `1px solid ${C.border}`,
    backdropFilter: 'blur(12px)',
  };

  // Avatar to display: local preview > saved profileImage > null (initials fallback)
  const avatarSrc = avatarPreview || user?.profileImage || null;
  const initials = (user?.username || 'U').charAt(0).toUpperCase();

  return (
    <div style={{
      maxWidth: '640px', margin: '0 auto',
      opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(12px)',
      transition: 'all 0.5s ease',
    }}>
      <PageHeader title="Profile Settings" subtitle="Manage your account details" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Avatar + Account Info */}
        <div style={sectionStyle}>
          <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '15px', fontWeight: 700, color: C.white, margin: '0 0 24px' }}>
            Account Information
          </h3>

          {/* Avatar upload */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px' }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              {/* Circle */}
              <div
                onClick={handleAvatarClick}
                style={{
                  width: '80px', height: '80px', borderRadius: '50%',
                  overflow: 'hidden', cursor: 'pointer',
                  border: `2px solid ${C.border}`,
                  boxShadow: '0 0 0 4px rgba(0,212,255,0.06)',
                  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                  position: 'relative',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.4)'; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(0,212,255,0.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(0,212,255,0.06)'; }}
              >
                {avatarSrc ? (
                  <img src={avatarSrc} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{
                    width: '100%', height: '100%',
                    background: `linear-gradient(135deg, ${C.cyan}, ${C.violet})`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '28px', fontWeight: 800, color: '#fff',
                    fontFamily: '"Roboto Mono", monospace',
                  }}>
                    {initials}
                  </div>
                )}
                {/* Camera overlay */}
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'rgba(0,0,0,0.45)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: 0, transition: 'opacity 0.2s ease',
                }}
                  onMouseEnter={e => e.currentTarget.style.opacity = 1}
                  onMouseLeave={e => e.currentTarget.style.opacity = 0}
                >
                  {uploadingAvatar
                    ? <div style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                    : <Camera size={20} strokeWidth={2} style={{ color: '#fff' }} />
                  }
                </div>
              </div>
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                style={{ display: 'none' }}
                onChange={handleAvatarChange}
              />
            </div>
            <div>
              <p style={{ fontSize: '13px', fontWeight: 700, color: C.white, margin: '0 0 4px' }}>Profile Picture</p>
              <p style={{ fontSize: '12px', color: C.muted, margin: '0 0 10px', lineHeight: 1.5 }}>
                JPG, PNG, WEBP or GIF — max 2MB
              </p>
              <button
                onClick={handleAvatarClick}
                disabled={uploadingAvatar}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  padding: '0 14px', height: '32px', borderRadius: '8px',
                  background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)',
                  color: C.cyan, fontSize: '12px', fontWeight: 700,
                  cursor: uploadingAvatar ? 'not-allowed' : 'pointer',
                  opacity: uploadingAvatar ? 0.6 : 1,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => { if (!uploadingAvatar) { e.currentTarget.style.background = 'rgba(0,212,255,0.14)'; e.currentTarget.style.borderColor = 'rgba(0,212,255,0.35)'; }}}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,212,255,0.08)'; e.currentTarget.style.borderColor = 'rgba(0,212,255,0.2)'; }}
              >
                <Camera size={12} strokeWidth={2.5} />
                {uploadingAvatar ? 'Uploading...' : 'Change Photo'}
              </button>
            </div>
          </div>

          {/* Editable fields */}
          <form onSubmit={handleSaveProfile}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              {[
                { label: 'Username', value: formUsername, setValue: setFormUsername, icon: User, placeholder: 'Your username' },
                { label: 'Email Address', value: formEmail, setValue: setFormEmail, icon: Mail, placeholder: 'Your email' },
              ].map(({ label, value, setValue, icon, placeholder }) => (
                <div key={label}>
                  <label style={labelStyle}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    <FieldIcon icon={icon} />
                    <input
                      type={label === 'Email Address' ? 'email' : 'text'}
                      value={value}
                      onChange={e => setValue(e.target.value)}
                      placeholder={placeholder}
                      required
                      style={{ ...inputStyle, paddingLeft: '40px', paddingRight: '14px' }}
                      onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                      onBlur={e => e.target.style.borderColor = '#0E2035'}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" disabled={savingProfile || !profileInfoChanged}>
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </div>

        {/* Change Password */}
        <div style={sectionStyle}>
          <h3 style={{ fontFamily: '"Roboto Mono", monospace', fontSize: '15px', fontWeight: 700, color: C.white, margin: '0 0 20px' }}>
            Change Password
          </h3>
          <form onSubmit={handleChangePassword}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              {[
                { label: 'Current Password', value: currentPassword, setValue: setCurrentPassword, show: showCurrent, setShow: setShowCurrent },
                { label: 'New Password', value: newPassword, setValue: setNewPassword, show: showNew, setShow: setShowNew },
                { label: 'Confirm New Password', value: confirmNewPassword, setValue: setConfirmNewPassword, show: showConfirm, setShow: setShowConfirm },
              ].map(({ label, value, setValue, show, setShow }) => (
                <div key={label}>
                  <label style={labelStyle}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    <FieldIcon icon={Lock} />
                    <input
                      type={show ? 'text' : 'password'}
                      value={value}
                      onChange={e => setValue(e.target.value)}
                      required
                      style={{ ...inputStyle, paddingLeft: '40px', paddingRight: '44px' }}
                      onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                      onBlur={e => e.target.style.borderColor = '#0E2035'}
                    />
                    <button
                      type="button"
                      onClick={() => setShow(!show)}
                      style={{
                        position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', color: '#6B90A8', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', padding: '2px',
                      }}
                    >
                      {show ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" disabled={passwordLoading || !currentPassword || !newPassword || !confirmNewPassword}>
                {passwordLoading ? "Saving..." : "Change Password"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default ProfilePage;
