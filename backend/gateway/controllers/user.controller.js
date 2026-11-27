
export const getCurrentUser = async (req,res) => {
    try {
        return res.set("Cache-Control", "no-store").status(200).json({success:true , user:req.user ?? null})
    } catch (error) {
        console.log(error)
         return res.status(500).json({success:false , message:error.message
         })
    }
}
