import React from 'react'
import { UserPlus, Check } from 'lucide-react'

const RecommendedUserCard = ({ user, onSendRequest, isPending, hasRequested }) => {
  const handleSendRequest = () => {
    onSendRequest(user._id)
  }

  return (
    <div className="card bg-base-200 hover:shadow-md transition-shadow">
      <div className="card-body p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="avatar size-12">
            <img 
              src={user.profilePic || 'https://avatar.iran.liara.run/public/1.png'} 
              alt={user.fullName}
              onError={(e) => {
                e.target.src = 'https://avatar.iran.liara.run/public/1.png'
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{user.fullName}</h3>
            <p className="text-sm text-gray-500 truncate">{user.nativeLanguage} native</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="badge badge-primary text-xs">
            {getLanguageFlag(user.nativeLanguage)}
            Native: {user.nativeLanguage}
          </span>
          <span className="badge badge-secondary text-xs">
            {getLanguageFlag(user.learningLanguage)}
            Learning: {user.learningLanguage}
          </span>
        </div>
        
        {user.bio && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{user.bio}</p>
        )}
        
        <button 
          onClick={handleSendRequest}
          disabled={isPending || hasRequested}
          className={`btn w-full ${
            hasRequested 
              ? 'btn-success' 
              : 'btn-outline'
          }`}
        >
          {isPending ? (
            <span className="loading loading-spinner loading-sm" />
          ) : hasRequested ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Request Sent
            </>
          ) : (
            <>
              <UserPlus className="w-4 h-4 mr-2" />
              Send Request
            </>
          )}
        </button>
      </div>
    </div>
  )
}

function getLanguageFlag(language) {
  if (!language) return null;
  const langLower = language.toLowerCase();
  const LANGUAGE_TO_FLAG = {
    'english': 'us',
    'spanish': 'es',
    'french': 'fr',
    'german': 'de',
    'italian': 'it',
    'portuguese': 'pt',
    'russian': 'ru',
    'japanese': 'jp',
    'korean': 'kr',
    'chinese': 'cn',
    'arabic': 'sa',
    'hindi': 'in'
  };
  const countryCode = LANGUAGE_TO_FLAG[langLower];
  if (countryCode) {
    return (
      <img 
        src={`https://flagcdn.com/24x18/${countryCode}.png`}
        alt={`${langLower} flag`}
        className="h-3 mr-1 inline-block"
      />
    )
  }
  return null;
}

export default RecommendedUserCard
