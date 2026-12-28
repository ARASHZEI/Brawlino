#define UNICODE
#include <stdio.h>
#include <windows.h>
#include <shlobj.h>
#include <shlwapi.h>

static int fail(LPCWSTR message) {
    MessageBoxW(NULL, message, L"Brawlino 2.0.1", MB_ICONERROR);
    return 1;
}

int WINAPI WinMain(HINSTANCE instance, HINSTANCE prev, LPSTR args, int show) {
    WCHAR path[MAX_PATH], edge[MAX_PATH], tmp[MAX_PATH];
    int roots[] = {CSIDL_PROGRAM_FILESX86, CSIDL_PROGRAM_FILES, CSIDL_LOCAL_APPDATA};
    int i;
    for (i=0; i<3; i++) {
        if (SUCCEEDED(SHGetFolderPathW(NULL, roots[i], NULL, 0, edge)) &&
            PathAppendW(edge,L"Microsoft\\Edge\\Application\\msedge.exe") && PathFileExistsW(edge)) break;
    }
    if (i==3) return fail(L"Please install Microsoft Edge to run Brawlino.");
    if (FAILED(SHGetFolderPathW(NULL, CSIDL_LOCAL_APPDATA, NULL, 0, path)) ||
        !PathAppendW(path,L"Brawlino") ||
        (!CreateDirectoryW(path,NULL) && GetLastError()!=ERROR_ALREADY_EXISTS) ||
        !GetTempFileNameW(path,L"brl",0,tmp)) return fail(L"Cannot create local app files.");
    HRSRC res=FindResourceW(instance,MAKEINTRESOURCEW(101),RT_RCDATA);
    DWORD size=SizeofResource(instance,res), written=0;
    void *data=LockResource(LoadResource(instance,res));
    HANDLE file=CreateFileW(tmp,GENERIC_WRITE,0,NULL,CREATE_ALWAYS,FILE_ATTRIBUTE_NORMAL,NULL);
    BOOL ok=data && size && WriteFile(file,data,size,&written,NULL) && written==size;
    if(file!=INVALID_HANDLE_VALUE) CloseHandle(file);
    if(!ok || !PathAppendW(path,L"index.html") || !MoveFileExW(tmp,path,MOVEFILE_REPLACE_EXISTING)){
        DeleteFileW(tmp);
        return fail(L"Cannot save Brawlino in LocalAppData.");
    }
    WCHAR url[2048], command[2600];
    DWORD length=2048;
    if(FAILED(UrlCreateFromPathW(path,url,&length,0))) return fail(L"Invalid app path.");
    swprintf(command,2600,L"\"%ls\" --app=\"%ls\"",edge,url);
    STARTUPINFOW start={sizeof(start)};
    PROCESS_INFORMATION process;
    if(!CreateProcessW(edge,command,NULL,NULL,FALSE,0,NULL,NULL,&start,&process))
        return fail(L"Cannot start Microsoft Edge.");
    CloseHandle(process.hThread);
    CloseHandle(process.hProcess);
    return 0;
}
