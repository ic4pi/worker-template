import base64

import torch
import runpod
from diffusers import WanPipeline, AutoencoderKLWan
from diffusers.utils import export_to_video


MODEL_ID = "Wan-AI/Wan2.2-TI2V-5B-Diffusers"


# Load model once when the worker starts
vae = AutoencoderKLWan.from_pretrained(
    MODEL_ID,
    subfolder="vae",
    torch_dtype=torch.float32,
)

pipe = WanPipeline.from_pretrained(
    MODEL_ID,
    vae=vae,
    torch_dtype=torch.bfloat16,
)

# Use CPU offloading to reduce VRAM usage
pipe.enable_model_cpu_offload()


def handler(event):
    job_input = event.get("input", {})

    prompt = job_input.get("prompt", "")
    if not prompt:
        return {"error": "Missing 'prompt' in input."}

    negative_prompt = job_input.get("negative_prompt", "")
    height = job_input.get("height", 704)
    width = job_input.get("width", 1280)
    num_frames = job_input.get("num_frames", 121)
    num_inference_steps = job_input.get("num_inference_steps", 50)
    guidance_scale = job_input.get("guidance_scale", 5.0)
    seed = job_input.get("seed", 42)

    generator = torch.Generator("cpu").manual_seed(seed)

    output = pipe(
        prompt=prompt,
        negative_prompt=negative_prompt,
        height=height,
        width=width,
        num_frames=num_frames,
        guidance_scale=guidance_scale,
        num_inference_steps=num_inference_steps,
        generator=generator,
    ).frames[0]

    output_path = "/tmp/output.mp4"

    export_to_video(
        output,
        output_path,
        fps=24,
    )

    with open(output_path, "rb") as f:
        video_b64 = base64.b64encode(f.read()).decode("utf-8")

    return {
        "video_base64": video_b64,
        "seed": seed,
    }


runpod.serverless.start({"handler": handler})
