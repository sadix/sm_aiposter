'use client'

import React, { useState, useRef, useEffect } from 'react';
import { Upload, Instagram, Facebook, Linkedin, Twitter, Wand2, Download, Share2, Check, Loader2, Sparkles, ToyBrick } from 'lucide-react';
import puter from '@heyputer/puter.js';
import { blob } from 'stream/consumers';
import { TLSSocket } from 'tls';

import { UsageComponent } from '@/components/usageComponent';
import { navigate } from 'next/dist/client/components/segment-cache/navigation';

interface PlatformsInterface{
  [key:string]: PlatformInterface;
}

interface PlatformInterface{
  name: string;
  icon:any;
  width:number;
  height:number;
  color:string;
}

interface isPostingInterface{
  [key:string]: boolean;
}

const PLATFORM_SPECS:PlatformsInterface = {
  instagram: { name: 'Instagram', icon: Instagram, width: 1080, height: 1080, color: '#E4405F' },
  facebook: { name: 'Facebook', icon: Facebook, width: 1200, height: 630, color: '#1877F2' },
  linkedin: { name: 'LinkedIn', icon: Linkedin, width: 1200, height: 627, color: '#0A66C2' },
  twitter: { name: 'Twitter/X', icon: Twitter, width: 1200, height: 675, color: '#000000' }
};

interface Poster {
  imageUrl: string;
  productName:string;
  tagline:string;
  platform:string;
  timestamp: number;
}

interface Posters {
  [key:string]: Poster;
}

interface ConnectedAccountsInterface {
  [key:string]: ConnectedAccountInterface
}

interface ConnectedAccountInterface{
  connected: boolean;
  username: string;
}

interface PuterAuthInterface{
  username?: string;
  token: string;
  usage: JSON;
}

export default function ProductPosterSaaS() {
  const [uploadedImage, setUploadedImage] = useState<string | null |Blob|undefined | ArrayBuffer>(null);
  const [productName, setProductName] = useState('');
  const [tagline, setTagline] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState(['instagram']);
  const [generatedPosters, setGeneratedPosters] = useState<Posters>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccountsInterface >({});
  const [isPosting, setIsPosting] = useState<isPostingInterface>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [puterAuth, setPuterAuth] = useState<PuterAuthInterface|null>(null);




  const fetchData = async () => {

        
        //const userName = (await puter.auth.getUser()).username;
        //const usageN = (await puter.auth.getMonthlyUsage()).usage['resource'].units.toString();

        setPuterAuth({
        username:(await puter.auth.getUser()).username,
        token:puter.authToken?puter.authToken:"",
        //usage: (await puter.auth.getMonthlyUsage()).usage,
        //usage: JSON.parse(JSON.stringify((await puter.auth.getMonthlyUsage()).usage['gemini:gemini-2_dot_5-flash-image-preview:1x1'])),
        usage: JSON.parse(JSON.stringify((await puter.auth.getMonthlyUsage()).usage)),


      });

      }

  useEffect( () =>  {

    if(!puterAuth){
      //alert(`You're not connected to Puter`);
      //puter.auth.signIn();
      //setTimeout(function(){alert(`You're been connected to Puter`)}, 2000);
      fetchData();

    }
    else{
      
      fetchData();
      
    }

  }, []);

  const handleImageUpload = (e:any) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => setUploadedImage(e.target?e.target.result:null);
      reader.readAsDataURL(file);
    }
  };

  const togglePlatform = (platform:string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  };

  const generatePosters = async () => {
    if (!uploadedImage || !productName) return;
    
    setIsGenerating(true);
    
    // Simulate AI generation with delay
    //await new Promise(resolve => setTimeout(resolve, 2000));

    if(!puterAuth){
      alert(`Your temporary Puter account is being generated`);
      //puter.auth.signIn();

    }
    else{
      fetchData();
    }
    
    const posters:Posters = {};
    const stringyfiedUploadedImage = (typeof uploadedImage === 'string')?uploadedImage:"";
    const aiImagePromises = selectedPlatforms.map( async platform => {
      const  generated_image = await puter.ai.txt2img(`The image provided features our product.
        Generate a vibrant, square advertisement showcasing the product. 
        It is very important that the appearance of the product must not be changed.
         Do not change the color or shape of the product. 
         The product is positioned at a good angle, appearing as if it's in motion.
         The background transitions from a deep color at the center to a gradient of lighter color at the edges.
          Text above the product reads "${productName}" in bold, white uppercase letters. 
          A "SHOP NOW" button is at the bottom, both enclosed in white rectangles.
           The lighting is bright and even, highlighting the details of the product.
          Again, it is very important:the product must not be changed.`,
        {
          model:  "gemini-2.5-flash-image-preview",
          quality: "low",
          image_url: stringyfiedUploadedImage,
        }
      ); 
      

      posters[platform] = {
        imageUrl: generated_image.src,
        productName,
        tagline,
        platform,
        timestamp: Date.now()
      };

    });
    
    await Promise.all(aiImagePromises);

    setGeneratedPosters(posters);
    fetchData();
    setIsGenerating(false);
  };

  const connectAccount = (platform:string) => {
    // Simulate OAuth connection
    setConnectedAccounts(prev => ({
      ...prev,
      [platform]: {
        connected: true,
        username: `@your${platform}handle`
      }
    }));
  };

  const disconnectAccount = (platform:string) => {
    setConnectedAccounts(prev => {
      const updated = { ...prev };
      delete updated[platform];
      return updated;
    });
  };

  async function srcToFile(src: string, fileName: string, mimeType: string): Promise<File> {
  const response = await fetch(src);
  const buffer = await response.arrayBuffer();
  return new File([buffer], fileName, { type: mimeType });
}

  const postToPlatform = async (platform:string) => {
    setIsPosting(prev => ({ ...prev, [platform]: true }));
    
    // Simulate posting delay
   // await new Promise(resolve => setTimeout(resolve, 1500));
   const shareData = {
    title: generatedPosters[platform].productName,
    text: generatedPosters[platform].tagline,
    url: "",
    files: [ await srcToFile(generatedPosters[platform].imageUrl,"poster.jpeg","image/jpeg") ]
  };

    try{
      await navigator.share(shareData);
    }
    catch(err){
      alert(`Error Posting  to ${PLATFORM_SPECS[platform].name}! : ${err}`);
    }
    
    setIsPosting(prev => ({ ...prev, [platform]: false }));
    alert(`Posted successfully to ${PLATFORM_SPECS[platform].name}! 🎉`);
  };

  const downloadPoster = (platform:string) => {
    // In a real app, this would trigger actual download
    alert(`Downloading ${PLATFORM_SPECS[platform].name} poster...`);
  };

  return (
    
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                PosterAI
              </h1>
              <p className="text-xs text-gray-500">AI Product Poster Generator</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Free Plan</span>
            
            {puterAuth? (<><span className="text-sm text-gray-600">{puterAuth.username} is on line |</span><UsageComponent usageObject={puterAuth.usage} /></> ):('OFFLINE') }
            <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-shadow" onClick={() => { puter.auth.signIn()}}>
              Upgrade Pro
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Upload & Settings */}
          <div className="space-y-6">
            {/* Upload Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-purple-600" />
                Upload Product Image
              </h2>
              
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-colors"
              >
                {(uploadedImage && (typeof uploadedImage === 'string')  ) ? (
                  <img src={uploadedImage} alt="Product" className="max-h-48 mx-auto rounded-lg" />
                ) : (
                  <div>
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 font-medium">Click to upload product image</p>
                    <p className="text-sm text-gray-400 mt-1">PNG, JPG up to 10MB</p>
                  </div>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            {/* Product Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">Product Details</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="e.g., Premium Wireless Headphones"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tagline (Optional)
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="e.g., Sound that moves you"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Platform Selection */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">Select Platforms</h2>
              
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(PLATFORM_SPECS).map(([key, platform]) => {
                  const Icon = platform.icon;
                  const isSelected = selectedPlatforms.includes(key);
                  
                  return (
                    <button
                      key={key}
                      onClick={() => togglePlatform(key)}
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                        isSelected
                          ? 'border-purple-500 bg-purple-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="w-5 h-5" style={{ color: platform.color }} />
                      <div className="flex-1 text-left">
                        <p className="font-medium text-sm">{platform.name}</p>
                        <p className="text-xs text-gray-500">{platform.width}×{platform.height}</p>
                      </div>
                      {isSelected && <Check className="w-5 h-5 text-purple-600" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={generatePosters}
              disabled={!uploadedImage || !productName || isGenerating}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold text-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  Generate AI Posters
                </>
              )}
            </button>
          </div>

          {/* Right Column - Generated Posters */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">Generated Posters</h2>
              
              {Object.keys(generatedPosters).length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500">Your AI-generated posters will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(generatedPosters).map(([platform, poster]) => {
                    const spec = PLATFORM_SPECS[platform];
                    const Icon = spec.icon;
                    const isConnected = connectedAccounts[platform]?.connected;
                    
                    return (
                      <div key={platform} className="border border-gray-200 rounded-xl overflow-hidden">
                        {/* Poster Preview */}
                        <div className="relative bg-gradient-to-br from-gray-900 to-gray-700 aspect-[1.2/1] flex items-center justify-center p-8">
                          <div className="text-center">
                            <img 
                              src={poster.imageUrl} 
                              alt={poster.productName}
                              className="max-h-40 mx-auto mb-4 rounded-lg shadow-2xl"
                            />
                            
                            <h3 className="text-white text-2xl font-bold mb-2">{poster.productName}</h3>
                            {poster.tagline && (
                              <p className="text-gray-300 text-sm">{poster.tagline}</p>
                            )}
                          </div>
                          
                          {/* Platform Badge */}
                          <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full flex items-center gap-2 shadow-lg">
                            <Icon className="w-4 h-4" style={{ color: spec.color }} />
                            <span className="text-xs font-medium">{spec.name}</span>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="p-4 bg-gray-50 space-y-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => downloadPoster(platform)}
                              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-white transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                            >
                              <Download className="w-4 h-4" />
                              Download
                            </button>
                            
                            {isConnected ? (
                              <button
                                onClick={() => postToPlatform(platform)}
                                disabled={isPosting[platform]}
                                className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-shadow flex items-center justify-center gap-2 text-sm font-medium disabled:opacity-50"
                              >
                                {isPosting[platform] ? (
                                  <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Posting...
                                  </>
                                ) : (
                                  <>
                                    <Share2 className="w-4 h-4" />
                                    Post Now
                                  </>
                                )}
                              </button>
                            ) : (
                              <button
                                onClick={() => connectAccount(platform)}
                                className="flex-1 px-4 py-2 border-2 border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                              >
                                <Share2 className="w-4 h-4" />
                                Connect
                              </button>
                            )}
                          </div>
                          
                          {isConnected && (
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-green-600 flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                Connected: {connectedAccounts[platform].username}
                              </span>
                              <button
                                onClick={() => disconnectAccount(platform)}
                                className="text-gray-500 hover:text-red-600"
                              >
                                Disconnect
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}