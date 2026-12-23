#import <objc/NSObject.h>
typedef struct { double x, y; } NSPoint;
typedef struct { double width, height; } NSSize;
typedef struct { NSPoint origin; NSSize size; } NSRect;
@class NSString, NSURL, NSWindow, NSMenu, NSMenuItem, NSView;
@interface NSApplication : NSObject
+ (instancetype)sharedApplication;
- (BOOL)setActivationPolicy:(long)p;
- (void)setMainMenu:(NSMenu *)m;
- (void)activateIgnoringOtherApps:(BOOL)b;
- (void)terminate:(id)sender;
- (void)setDelegate:(id)delegate;
- (void)run;
@end
@interface NSMenu : NSObject
- (void)addItem:(NSMenuItem *)item;
- (NSMenuItem *)addItemWithTitle:(NSString *)t action:(SEL)action keyEquivalent:(NSString *)key;
@end
@interface NSMenuItem : NSObject
- (void)setSubmenu:(NSMenu *)menu;
@end
@interface NSScreen : NSObject
+ (instancetype)mainScreen;
- (NSRect)visibleFrame;
@end
@interface NSWindow : NSObject
- (instancetype)initWithContentRect:(NSRect)frame styleMask:(NSUInteger)styles backing:(NSUInteger)backing defer:(BOOL)defer;
- (void)setTitle:(NSString *)title;
- (void)setContentView:(NSView *)view;
- (void)setContentMinSize:(NSSize)size;
- (void)setReleasedWhenClosed:(BOOL)released;
- (void)center;
- (void)makeKeyAndOrderFront:(id)sender;
@end
@interface NSBundle : NSObject
+ (instancetype)mainBundle;
- (NSURL *)resourceURL;
@end
@interface NSURL : NSObject
- (NSURL *)URLByAppendingPathComponent:(NSString *)path;
@end
@interface NSView : NSObject
@end
@interface WKWebViewConfiguration : NSObject
@end
@interface WKWebView : NSView
- (instancetype)initWithFrame:(NSRect)frame configuration:(WKWebViewConfiguration *)config;
- (id)loadFileURL:(NSURL *)url allowingReadAccessToURL:(NSURL *)root;
@end
