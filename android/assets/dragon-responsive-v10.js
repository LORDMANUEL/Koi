(function(root){
'use strict';
root.KinDragon={create(ctx){
 const landscape=root.KinDragonLandscape.create(ctx),portrait=root.KinDragonPortrait.create(ctx);let active=landscape;
 return {resize(w,h){active=h>w*1.18?portrait:landscape;active.resize(w,h);},
 point(x,y,t){active.point(x,y,t)},interact(x,y,t){active.interact(x,y,t)},render(t){active.render(t)}};
}};
})(window);
