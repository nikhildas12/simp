import React from 'react'
import { Link } from 'react-router-dom'

const FriendCard = ({ friend }) => {
   return (
     <div className="card bg-base-200 hover:shadow-md transition-shadow">
        <div className="card-body p-4">

       
        <div className="flex items-center gap-3 mb-3">
            <div className="avatar size-12">
                <img 
                    src={friend.profilePic || 'https://avatar.iran.liara.run/public/1.png'} 
                    alt={friend.fullName}
                    onError={(e) => {
                        e.target.src = 'https://avatar.iran.liara.run/public/1.png'
                    }}
                />
            </div>
            <h3 className="font-semibold truncate">{friend.fullName}</h3>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
            <span className="badge badge-secondary text-xs">
                {getLanguageFlag(friend.learningLanguage)}
                Learning: {friend.learningLanguage}
            </span>
        </div>
        <Link to={`/chat/${friend._id}`} className="btn btn-outline w-full">
        Message
        </Link>
        </div>  
       
     </div>
   )
 }
 
 export default FriendCard

 function getLanguageFlag(language){
    if(!language) return null;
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
    if(countryCode){
        return(
            <img 
            src={`https://flagcdn.com/24x18/${countryCode}.png`}
              alt={`${langLower} flag`}
              className="h-3 mr-1 inline-block"
              />
        )
    }
    return null;
 }
 