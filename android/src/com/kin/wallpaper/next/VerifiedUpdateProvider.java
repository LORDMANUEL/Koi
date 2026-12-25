package com.kin.wallpaper.next;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
/** Only a verified APK in app-private cache; read grant issued by the visible install button. */
public final class VerifiedUpdateProvider extends ContentProvider{
    @Override public boolean onCreate(){return true;}
    private File file(Uri uri)throws FileNotFoundException{
        if(uri==null||!("/verified.apk".equals(uri.getPath()))||!((getContext().getPackageName()+".updates").equals(uri.getAuthority())))throw new FileNotFoundException("invalid update URI");
        File f=new File(getContext().getCacheDir(),UpdateChecker.FILE_NAME);
        if(!f.isFile())throw new FileNotFoundException("no verified update");
        return f;
    }
    @Override public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
        if(!"r".equals(mode))throw new FileNotFoundException("read only");return ParcelFileDescriptor.open(file(uri),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public String getType(Uri uri){return "application/vnd.android.package-archive";}
    @Override public Cursor query(Uri uri,String[] projection,String selection,String[] args,String sort){
        try{File f=file(uri);String[] requested=projection==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:projection;
            MatrixCursor c=new MatrixCursor(requested);Object[] row=new Object[requested.length];
            for(int i=0;i<requested.length;i++)row[i]=OpenableColumns.DISPLAY_NAME.equals(requested[i])?"KIN-update.apk":OpenableColumns.SIZE.equals(requested[i])?f.length():null;
            c.addRow(row);return c;
        }catch(FileNotFoundException ex){return null;}
    }
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
}
