const info = (msg: string, meta?: any) => {
  console.log(`[INFO] ${new Date().toISOString} - ${msg}`, meta ?? "");
};

const error = (msg: string, meta?: any) => {
  console.error(`[ERROR] ${new Date().toISOString} - ${msg}`, meta ?? "");
}

export default { info, error };