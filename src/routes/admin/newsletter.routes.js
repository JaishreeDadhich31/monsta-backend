const express=require("express");


const {
    create,
    view,
    changeStatus,
    destroy

}=require("../../controller/admin/newsletter.controller");


const router=express.Router();



module.exports=server=>{

    router.post("/create", create);

    


    router.post("/view",view);


    router.put(
        "/change-status",
        changeStatus
    );


    router.delete(
        "/delete",
        destroy
    );



    server.use(
        "/api/admin/newsletter",
        router
    );


}