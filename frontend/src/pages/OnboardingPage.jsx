import React, { useState } from 'react'
import useAuthUser from '../hooks/useAuthUser'
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CameraIcon } from "lucide-react";
import toast from 'react-hot-toast';
import { completeOnBoarding } from '../lib/api';

// Avatar options
const avatarOptions = [
  "https://avatar.iran.liara.run/public/1.png",
  "https://avatar.iran.liara.run/public/2.png", 
  "https://avatar.iran.liara.run/public/3.png",
  "https://avatar.iran.liara.run/public/4.png",
  "https://avatar.iran.liara.run/public/5.png",
  "https://avatar.iran.liara.run/public/6.png",
  "https://avatar.iran.liara.run/public/7.png",
  "https://avatar.iran.liara.run/public/8.png",
  "https://avatar.iran.liara.run/public/9.png",
  "https://avatar.iran.liara.run/public/10.png",
  "https://avatar.iran.liara.run/public/11.png",
  "https://avatar.iran.liara.run/public/12.png",
  "https://avatar.iran.liara.run/public/13.png",
  "https://avatar.iran.liara.run/public/14.png",
  "https://avatar.iran.liara.run/public/15.png",
  "https://avatar.iran.liara.run/public/16.png",
  "https://avatar.iran.liara.run/public/17.png",
  "https://avatar.iran.liara.run/public/18.png",
  "https://avatar.iran.liara.run/public/19.png",
  "https://avatar.iran.liara.run/public/20.png",
  "https://avatar.iran.liara.run/public/21.png",
  "https://avatar.iran.liara.run/public/22.png",
  "https://avatar.iran.liara.run/public/23.png",
  "https://avatar.iran.liara.run/public/24.png",
  "https://avatar.iran.liara.run/public/25.png",
  "https://avatar.iran.liara.run/public/26.png",
  "https://avatar.iran.liara.run/public/27.png",
  "https://avatar.iran.liara.run/public/28.png",
  "https://avatar.iran.liara.run/public/29.png",
  "https://avatar.iran.liara.run/public/30.png"
];

const OnboardingPage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  
  const [formState, setFormState] = useState({
    fullName: authUser?.fullName || "",
    bio: authUser?.bio || "",
    nativeLanguage: authUser?.nativeLanguage || "",
    learningLanguage: authUser?.learningLanguage || "",
    location: authUser?.location || "",
    profilePic: authUser?.profilePic || "",
  });

  const [showAvatarModal, setShowAvatarModal] = useState(false);

  const { mutate: onboardingMutation, isPending } = useMutation({
    mutationFn: completeOnBoarding,
    onSuccess: () => {
      toast.success("Profile onboarded successfully!");
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Onboarding failed');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onboardingMutation(formState);
  };

  const handleAvatarSelect = (avatarUrl) => {
    setFormState({...formState, profilePic: avatarUrl});
    setShowAvatarModal(false); // Close modal after selection
  };

  return (
    <div className="min-h-screen bg-base-100 flex items-center justify-center p-4">
      <div className="card bg-base-200 w-full max-w-3xl shadow-xl">
        <div className="card-body p-6 sm:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-center mb-6">
            Profile Setup
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="size-32 rounded-full bg-base-300 overflow-hidden border-4 border-primary/20">
                {formState.profilePic ? (
                  <img
                    src={formState.profilePic}
                    alt="Profile Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <CameraIcon className="size-12 text-base-content opacity-40" />
                  </div>
                )}
              </div>
              
              {/* Avatar Selection Button */}
              <div className="w-full flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAvatarModal(true)}
                  className="btn btn-outline btn-primary"
                >
                  <CameraIcon className="w-4 h-4 mr-2" />
                  Choose Avatar
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Full Name</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  className="input input-bordered"
                  value={formState.fullName}
                  onChange={(e) => setFormState({...formState, fullName: e.target.value})}
                  required
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Location</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter your location"
                  className="input input-bordered"
                  value={formState.location}
                  onChange={(e) => setFormState({...formState, location: e.target.value})}
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Native Language</span>
                </label>
                <select
                  className="select select-bordered"
                  value={formState.nativeLanguage}
                  onChange={(e) => setFormState({...formState, nativeLanguage: e.target.value})}
                  required
                >
                  <option value="">Select your native language</option>
                  <option value="english">English</option>
                  <option value="spanish">Spanish</option>
                  <option value="french">French</option>
                  <option value="german">German</option>
                  <option value="italian">Italian</option>
                  <option value="portuguese">Portuguese</option>
                  <option value="chinese">Chinese</option>
                  <option value="japanese">Japanese</option>
                  <option value="korean">Korean</option>
                  <option value="arabic">Arabic</option>
                  <option value="hindi">Hindi</option>
                </select>
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Learning Language</span>
                </label>
                <select
                  className="select select-bordered"
                  value={formState.learningLanguage}
                  onChange={(e) => setFormState({...formState, learningLanguage: e.target.value})}
                  required
                >
                  <option value="">Select language you want to learn</option>
                  <option value="english">English</option>
                  <option value="spanish">Spanish</option>
                  <option value="french">French</option>
                  <option value="german">German</option>
                  <option value="italian">Italian</option>
                  <option value="portuguese">Portuguese</option>
                  <option value="chinese">Chinese</option>
                  <option value="japanese">Japanese</option>
                  <option value="korean">Korean</option>
                  <option value="arabic">Arabic</option>
                  <option value="hindi">Hindi</option>
                </select>
              </div>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Bio</span>
              </label>
              <textarea
                className="textarea textarea-bordered h-24"
                placeholder="Tell us about yourself..."
                value={formState.bio}
                onChange={(e) => setFormState({...formState, bio: e.target.value})}
              ></textarea>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Custom Profile Picture URL (Optional)</span>
              </label>
              <input
                type="url"
                placeholder="Or enter your own profile picture URL"
                className="input input-bordered"
                value={formState.profilePic}
                onChange={(e) => setFormState({...formState, profilePic: e.target.value})}
              />
              <label className="label">
                <span className="label-text-alt">Leave empty to use selected avatar above</span>
              </label>
            </div>

            <div className="form-control mt-6">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <span className="loading loading-spinner loading-xs"></span>
                    Setting up profile...
                  </>
                ) : (
                  'Complete Setup'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Avatar Selection Modal */}
      {showAvatarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-base-100 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-base-300">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Choose Your Avatar</h2>
                <button
                  onClick={() => setShowAvatarModal(false)}
                  className="btn btn-sm btn-circle btn-ghost"
                >
                  ✕
                </button>
              </div>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-3">
                {avatarOptions.map((avatar, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleAvatarSelect(avatar)}
                    className={`w-16 h-16 rounded-full overflow-hidden border-2 transition-all duration-200 hover:scale-110 ${
                      formState.profilePic === avatar 
                        ? 'border-primary ring-2 ring-primary/50' 
                        : 'border-base-300 hover:border-primary/50'
                    }`}
                  >
                    <img
                      src={avatar}
                      alt={`Avatar ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
            
            <div className="p-6 border-t border-base-300 flex justify-end">
              <button
                onClick={() => setShowAvatarModal(false)}
                className="btn btn-ghost"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingPage