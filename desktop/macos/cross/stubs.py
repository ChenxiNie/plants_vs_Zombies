from pathlib import Path
for name, classes, syms in [
    ('objc', ['NSObject'],['_objc_autoreleasePoolPop','_objc_autoreleasePoolPush','_objc_msgSend','_objc_msgSend_stret','__objc_empty_cache','_objc_alloc']),
    ('CoreFoundation', [], ['___CFConstantStringClassReference']),
    ('Foundation',['NSBundle'],[]),
    ('AppKit',['NSMenu','NSMenuItem','NSApplication','NSScreen','NSWindow'],[]),
    ('WebKit',['WKWebView','WKWebViewConfiguration'],[])]:
    path='/usr/lib/libobjc.A.dylib' if name=='objc' else '/System/Library/Frameworks/'+name+'.framework/Versions/'+('C' if name in ['Foundation','AppKit'] else 'A')+'/'+name
    for cls in classes:
        syms.extend(['_OBJC_CLASS_$_'+cls,'_OBJC_METACLASS_$_'+cls])
    Path('lib'+name+'.tbd').write_text("""--- !tapi-tbd
tbd-version: 4
targets: [ x86_64-macos, arm64-macos ]
install-name: '%s'
exports:
  - targets: [ x86_64-macos, arm64-macos ]
    symbols: [ %s ]
...
"""%(path,', '.join(syms)))
