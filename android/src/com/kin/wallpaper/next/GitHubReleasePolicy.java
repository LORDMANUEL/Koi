package com.kin.wallpaper.next;

import java.net.URI;

/** Pure URL allowlist. Only the public repository and official GitHub release storage. */
final class GitHubReleasePolicy {
    static final String REPO="https://github.com/LORDMANUEL/Koi";
    static final String PAGE=REPO+"/releases/latest";
    static final String MANIFEST=PAGE+"/download/updates.json";
    static final int MAX_REDIRECTS=4;
    static final String GH="github.com", STORAGE="release-assets.githubusercontent.com", OBJECTS="objects.githubusercontent.com";
    static final String ROOT="/LORDMANUEL/Koi/releases/";
    private static URI validUri(String raw){
        if(raw==null||raw.length()>10000)return null;
        try{
            URI u=new URI(raw);
            if(!"https".equals(u.getScheme())||u.getHost()==null||u.getPort()!=-1||u.getRawUserInfo()!=null||u.getRawFragment()!=null)return null;
            String p=u.getRawPath();if(p==null||p.contains("..")||p.contains("%")||p.contains("//"))return null;
            return u;
        }catch(Exception e){return null;}
    }
    private static boolean repoPath(URI u,String file){
        if(!GH.equals(u.getHost())||u.getRawQuery()!=null)return false;
        String p=u.getRawPath();
        return p.matches(ROOT+"latest/download/"+file)||
            p.matches(ROOT+"download/[A-Za-z0-9][A-Za-z0-9._-]{0,79}/"+file);
    }
    static boolean initialManifest(String raw){return MANIFEST.equals(raw);}
    static boolean initialApk(String raw){
        URI u=validUri(raw);
        return u!=null&&raw.length()<=512&&repoPath(u,"[A-Za-z0-9][A-Za-z0-9._-]{0,119}\\.apk");
    }
    static boolean allowedHop(String raw,boolean apk){
        URI u=validUri(raw);if(u==null)return false;
        if(GH.equals(u.getHost()))return apk?repoPath(u,"[A-Za-z0-9][A-Za-z0-9._-]{0,119}\\.apk"):repoPath(u,"updates\\.json");
        if(!STORAGE.equals(u.getHost())&&!OBJECTS.equals(u.getHost()))return false;
        // Signed storage links require query parameters. Other CDN paths are denied.
        return u.getRawQuery()!=null&&u.getRawQuery().length()<=8192&&
            u.getRawPath().matches("/github-production-release-asset(?:-[A-Za-z0-9]+)?/[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)+");
    }
    static String redirect(String source,String location,boolean apk,int alreadyFollowed){
        if(alreadyFollowed>=MAX_REDIRECTS||!allowedHop(source,apk)||location==null||location.length()>10000)return null;
        try{
            // Protocol-relative links are allowed only if they resolve to an allowlisted official host.
            URI target=new URI(source).resolve(location);
            String result=target.toASCIIString();
            // Reject traversal even where URI.resolve normalizes it.
            if(location.contains("..")||!allowedHop(result,apk))return null;
            // Once handed to storage, don't follow a return redirect into a different release.
            if(!GH.equals(new URI(source).getHost())&&GH.equals(target.getHost()))return null;
            return result;
        }catch(Exception bad){return null;}
    }
}
