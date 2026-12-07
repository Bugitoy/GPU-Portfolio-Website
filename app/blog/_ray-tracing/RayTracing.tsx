import type { ReactNode } from 'react';
import { Code, Diagram, Note, Stats, Toc } from '../_study-talk/ui';
import { CircleGraph } from './CircleGraph';
import { FrameDiagram, PixelToRayDiagram, RgbaBytes, RtFileTree } from './diagrams';
import { RayScene } from './RayScene';
import { ShadingDemo } from './ShadingDemo';
import { Eq, Tex } from './Tex';

// How ray tracing works, explained through the first version of my C++ ray tracer. The general post blocks (Toc,
// Code, Note, Stats, Diagram) are shared with the Study-Talk posts.

function Shot({ src, w, h, alt, children }: { src: string; w: number; h: number; alt: string; children: ReactNode }) {
  return (
    <figure className="bp-fig">
      <a href={src} data-lightbox aria-label={`${alt} (opens the full-size screenshot)`}>
        <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
      </a>
      <figcaption>{children}</figcaption>
    </figure>
  );
}

const r = String.raw;

export function RayTracingPost() {
  return (
    <>
      <p className="lede">
        Ray tracing draws a picture by asking, for every pixel on the screen, what that pixel can see. It sends a ray
        from the camera through the pixel, finds the first thing the ray hits, and works out how brightly that spot is
        lit. Do that for every pixel and you have an image.
      </p>
      <p>
        This post explains the whole idea through the first version of a ray tracer I wrote in C++, which I built while
        working through{' '}
        <a href="https://github.com/TheCherno/RayTracing" target="_blank" rel="noopener">
          TheCherno&apos;s Ray Tracing series
        </a>
        . It is small, about 470 lines, and it draws lit spheres on the CPU, tracing the whole image again every frame.
        That makes it a good way in: every idea is a few lines of code you can read. The maths is written out in full,
        and the figures are interactive, so you can drag things around and watch the numbers change.{' '}
        <a href="https://github.com/Bugitoy/RayTracing" target="_blank" rel="noopener">
          The code is on GitHub
        </a>
        .
      </p>

      <Stats
        items={[
          ['469', 'lines of C++ in 7 files'],
          ['1', 'ray for every pixel'],
          ['2', 'spheres in the scene'],
          ['1', 'light'],
          ['0', 'triangles']
        ]}
      />

      <Toc
        items={[
          ['idea', 'The idea: a ray for every pixel'],
          ['code', 'The code at a glance'],
          ['frame', 'One frame, start to finish'],
          ['camera', 'From pixel to ray'],
          ['ray', 'A ray is a line'],
          ['sphere', 'Where a ray meets a sphere'],
          ['closest', 'The closest hit wins'],
          ['shading', 'How bright is the hit?'],
          ['pixel', 'Writing the pixel'],
          ['running', 'Running it'],
          ['limits', 'What this version can’t do'],
          ['next', 'Where I took it next']
        ]}
      />

      <h2 id="idea">The idea: a ray for every pixel</h2>
      <p>
        Most games draw with a <em>rasterizer</em>. It starts from the objects: each triangle is projected onto the
        screen, and the pixels it covers are filled in. A ray tracer works the other way round. It starts from the
        pixels. For each one it asks: if I look out from the camera through this pixel, what do I see?
      </p>
      <p>
        That question has a geometric answer. A ray leaves the camera and passes through the pixel&apos;s spot on an
        imaginary <strong>image plane</strong> in front of it. If the ray hits an object, the pixel shows that object,
        shaded by how much light reaches the spot it hit. If it hits nothing, the pixel shows the background. Here is my
        scene doing exactly that, slowed down to one ray at a time:
      </p>

      <RayScene />

      <p>
        The small picture in the corner is the image filling up as the rays come back. Notice the order: the bottom row
        first, left to right. That is the order the C++ traces in, for a reason we&apos;ll get to. Everything in the
        rest of the post is one of four steps in that loop:
      </p>
      <ol className="bp-steps">
        <li>
          <b>Turn the pixel into a ray.</b> The camera works out which way the ray points.
        </li>
        <li>
          <b>Find what the ray hits.</b> Some algebra finds where a line meets a sphere, and the nearest hit wins.
        </li>
        <li>
          <b>Work out how bright the hit is.</b> That depends on which way the surface faces compared with the light.
        </li>
        <li>
          <b>Write the colour.</b> Pack it into the image, then hand the image to the GPU to show.
        </li>
      </ol>

      <h2 id="code">The code at a glance</h2>
      <p>
        The project has two halves. <strong>Walnut</strong> is a small application framework: it opens a window with
        GLFW, talks to the graphics card through Vulkan, and draws the panels with Dear ImGui. It is only there to put
        the finished image on screen. <strong>My code</strong> is seven files in <code>RayTracing/src</code>, and every
        ray is traced there, on the CPU.
      </p>
      <RtFileTree />
      <p>
        The data is tiny. A ray is two vectors, and the scene is a list of spheres. The vector types come from glm, a
        maths library that gives C++ the same <code>vec3</code>, <code>dot</code> and <code>normalize</code> that shader
        languages have.
      </p>
      <Code file="Ray.h · Scene.h">{`struct Ray
{
    glm::vec3 Origin;
    glm::vec3 Direction;
};

struct Sphere
{
    glm::vec3 Position{0.0f};
    float Radius = 0.5f;

    glm::vec3 Albedo{1.0f};
};

struct Scene
{
    std::vector<Sphere> Spheres;
};`}</Code>
      <p>
        <strong>Albedo</strong> is a surface&apos;s base colour: how much of the red, green and blue light falling on it
        gets reflected, from 0 to 1. <code>WalnutApp.cpp</code> builds a scene of two spheres: a magenta one (albedo 1,
        0, 1) of radius 0.5 at the origin, and a bigger blue one (0.2, 0.3, 1) of radius 1.5 at (1, 0, −5), further back
        and to the right. The camera starts at (0, 0, 3), looking down the −z axis towards them. That is the scene in
        the 3D view above.
      </p>

      <h2 id="frame">One frame, start to finish</h2>
      <p>
        Walnut runs a loop and calls into my code twice per frame. <code>OnUpdate</code> lets the camera move, and{' '}
        <code>OnUIRender</code> draws the panels and then calls <code>Render()</code>, which traces a fresh image.
      </p>
      <Diagram caption={<>One frame. Every pixel is traced again each time round, whether anything changed or not.</>}>
        <FrameDiagram />
      </Diagram>
      <Code file="WalnutApp.cpp">{`void Render()
{
    Timer timer;

    m_Renderer.OnResize(m_ViewportWidth, m_ViewportHeight);
    m_Camera.OnResize(m_ViewportWidth, m_ViewportHeight);
    m_Renderer.Render(m_Scene, m_Camera);

    m_LastRenderTime = timer.ElapsedMillis();
}`}</Code>
      <p>
        The two <code>OnResize</code> calls return straight away unless the Viewport panel has changed size. When it
        has, the renderer reallocates its pixel array and the camera recalculates its rays. The Settings panel shows{' '}
        <code>m_LastRenderTime</code>, the time the last trace took. One quirk: the Viewport panel draws the image{' '}
        <em>before</em> <code>Render()</code> runs, so what you see on screen is always the image traced the frame
        before.
      </p>
      <p>The heart of the renderer is a double loop with one ray per pixel:</p>
      <Code file="Renderer.cpp">{`void Renderer::Render(const Scene& scene, const Camera& camera)
{
    Ray ray;
    ray.Origin = camera.GetPosition();

    for (uint32_t y = 0; y < m_FinalImage->GetHeight(); y++)
    {
        for (uint32_t x = 0; x < m_FinalImage->GetWidth(); x++)
        {
            ray.Direction = camera.GetRayDirections()[x + y * m_FinalImage->GetWidth()];
            glm::vec4 color = TraceRay(scene, ray);
            color = glm::clamp(color, glm::vec4(0.0f), glm::vec4(1.0f));
            m_ImageData[x + y * m_FinalImage->GetWidth()] = Utils::ConvertToRGBA(color);
        }
    }

    m_FinalImage->SetData(m_ImageData);
}`}</Code>
      <p>
        Every ray starts at the same point, the camera, so only the direction changes from pixel to pixel. The image is
        one flat array stored row after row, which is why pixel (x, y) lives at index <code>x + y × width</code>.
      </p>

      <h2 id="camera">From pixel to ray</h2>
      <p>
        The camera&apos;s job is to say which way the ray through pixel (x, y) points. It does this in three moves.
        First, it turns the pixel&apos;s position into coordinates that run from −1 to 1 across the view, whatever its
        size in pixels:
      </p>
      <Eq where="Camera::RecalculateRayDirections">{r`u = \frac{x}{W}\cdot 2 - 1, \qquad v = \frac{y}{H}\cdot 2 - 1`}</Eq>
      <p>
        Here <Tex>{r`W`}</Tex> and <Tex>{r`H`}</Tex> are the viewport&apos;s width and height in pixels. Then it runs
        that point backwards through the camera&apos;s lens. A projection matrix <Tex>{r`P`}</Tex> is what a rasterizer
        uses to squash the 3D view onto the screen; its inverse un-squashes a point on the screen back into a position
        in front of the camera. A view matrix <Tex>{r`V`}</Tex> describes where the camera is and which way it faces;
        its inverse turns a direction relative to the camera into one in the world:
      </p>
      <Eq>{r`\mathbf{p} = P^{-1}\begin{pmatrix} u \\ v \\ 1 \\ 1 \end{pmatrix}, \qquad \vd_{\text{view}} = \operatorname{normalize}\!\left(\frac{\mathbf{p}_{xyz}}{p_w}\right), \qquad \vd = V^{-1}\begin{pmatrix} \vd_{\text{view}} \\ 0 \end{pmatrix}`}</Eq>
      <p>
        The 0 in the last step matters. A 4D vector ending in 0 is a direction rather than a position, so the view
        matrix rotates it but doesn&apos;t move it. For this camera, with a 45° vertical field of view, all that matrix
        work comes down to something simple. Before it&apos;s normalized, the direction is
      </p>
      <Eq>{r`\vd_{\text{view}} \;\propto\; \begin{pmatrix} u \cdot \tfrac{W}{H}\tan 22.5^\circ \\[2pt] v \cdot \tan 22.5^\circ \\[2pt] -1 \end{pmatrix}`}</Eq>
      <p>
        So the ray always goes one unit forward (down −z), and leans sideways in proportion to where its pixel is.
        Through the top edge of the view (<Tex>{r`v = 1`}</Tex>), it climbs <Tex>{r`\tan 22.5^\circ \approx 0.41`}</Tex>{' '}
        units for every unit forward: half of the 45° field of view. The <Tex>{r`\tfrac{W}{H}`}</Tex> stretches the
        sideways lean, so a wide window sees more to the sides without stretching the picture.
      </p>
      <Diagram caption={<>The three moves for one pixel of a small 8 × 5 image.</>}>
        <PixelToRayDiagram />
      </Diagram>
      <Code file="Camera.cpp · RecalculateRayDirections, inside a loop over every pixel">{`glm::vec2 coord = { (float)x / (float)m_ViewportWidth, (float)y / (float)m_ViewportHeight };
coord = coord * 2.0f - 1.0f; // -1 -> 1

glm::vec4 target = m_InverseProjection * glm::vec4(coord.x, coord.y, 1, 1);
glm::vec3 rayDirection = glm::vec3(m_InverseView * glm::vec4(glm::normalize(glm::vec3(target) / target.w), 0)); // World space
m_RayDirections[x + y * m_ViewportWidth] = rayDirection;`}</Code>
      <p>
        These directions depend only on the camera and the viewport size, so the camera works them all out once and
        keeps them in <code>m_RayDirections</code>, one per pixel. It recalculates them when the viewport is resized or
        the camera moves. On every other frame the renderer just reads them.
      </p>
      <p>
        <strong>Moving the camera.</strong> Hold the right mouse button and the camera flies: W and S move along the
        view direction, A and D move sideways, Q and E move down and up, all at 5 units a second, and moving the mouse
        turns it. A turn is two small rotations, pitch (around the camera&apos;s right-hand axis) and yaw (around the
        world&apos;s up axis), combined into a single quaternion and applied to the forward direction. Any movement
        rebuilds the view matrix and every ray direction.
      </p>

      <h2 id="ray">A ray is a line</h2>
      <p>A ray is a starting point and a direction, and every point along it can be written as</p>
      <Eq>{r`\vP(t) = \vO + t\,\vd`}</Eq>
      <p>
        <Tex>{r`\vO`}</Tex> is the origin (the camera), <Tex>{r`\vd`}</Tex> is the direction, and <Tex>{r`t`}</Tex> says
        how far along to go. <Tex>{r`t = 0`}</Tex> is the camera itself, <Tex>{r`t = 1`}</Tex> is one step of{' '}
        <Tex>{r`\vd`}</Tex> further on, and a negative <Tex>{r`t`}</Tex> is behind the camera. The camera normalizes its
        directions, so <Tex>{r`\lVert\vd\rVert = 1`}</Tex> and <Tex>{r`t`}</Tex> is simply the distance travelled.
        Finding where a ray hits something means finding the <Tex>{r`t`}</Tex> at which <Tex>{r`\vP(t)`}</Tex> lands on
        its surface.
      </p>
      <Note label="Names">
        The comment at the top of <code>TraceRay</code> calls the origin <em>a</em> and the direction <em>b</em>.
        I&apos;ll use <Tex>{r`\vO`}</Tex> and <Tex>{r`\vd`}</Tex> instead, to keep <em>a</em>, <em>b</em> and <em>c</em>{' '}
        free for the quadratic below, which is how the code itself uses them.
      </Note>

      <h2 id="sphere">Where a ray meets a sphere</h2>
      <p>
        Start with a sphere of radius <Tex>{r`r`}</Tex> centred on the origin. A point is on its surface when its
        distance from the centre is <Tex>{r`r`}</Tex>:
      </p>
      <Eq>{r`x^2 + y^2 + z^2 = r^2 \quad\Longleftrightarrow\quad \vP\cdot\vP = r^2`}</Eq>
      <p>
        Put the ray in for <Tex>{r`\vP`}</Tex>, and multiply out the dot product the same way you&apos;d expand{' '}
        <Tex>{r`(p + q)^2`}</Tex>:
      </p>
      <Eq>{r`\begin{aligned}
(\vO + t\,\vd)\cdot(\vO + t\,\vd) &= r^2 \\
(\vd\cdot\vd)\,t^2 + 2(\vO\cdot\vd)\,t + \vO\cdot\vO - r^2 &= 0
\end{aligned}`}</Eq>
      <p>
        Everything except <Tex>{r`t`}</Tex> is a known number, so this is an ordinary quadratic,{' '}
        <Tex>{r`\ca{a}t^2 + \cb{b}t + \cc{c} = 0`}</Tex>, with
      </p>
      <Eq where="Renderer::TraceRay">{r`\ca{a} = \vd\cdot\vd, \qquad \cb{b} = 2\,(\vO\cdot\vd), \qquad \cc{c} = \vO\cdot\vO - r^2`}</Eq>
      <p>and the quadratic formula from school solves it:</p>
      <Eq>{r`t = \frac{-\cb{b} \pm \sqrt{\Delta}}{2\ca{a}}, \qquad \Delta = \cb{b}^2 - 4\ca{a}\cc{c}`}</Eq>
      <p>
        The part under the square root, the <strong>discriminant</strong> <Tex>{r`\Delta`}</Tex>, answers the yes-or-no
        question before any square root is taken. If it is negative there is no real solution, and the ray misses. If it
        is zero, the ray just grazes the surface. If it is positive, there are two solutions: where the ray goes in and
        where it comes out.
      </p>
      <p>
        <strong>Spheres that aren&apos;t at the origin.</strong> Instead of moving the sphere to the origin, the code
        moves the ray by the same amount: it subtracts the sphere&apos;s centre <Tex>{r`\vC`}</Tex> from the ray&apos;s
        origin and uses <Tex>{r`\vO - \vC`}</Tex> in place of <Tex>{r`\vO`}</Tex>. The geometry is the same; only the
        numbers shift. Here is the whole test, one sphere at a time:
      </p>
      <Code file="Renderer.cpp · TraceRay">{`for (const Sphere& sphere : scene.Spheres)
{
    glm::vec3 origin = ray.Origin - sphere.Position;

    float a = glm::dot(ray.Direction, ray.Direction);
    float b = 2.0f * glm::dot(origin, ray.Direction);
    float c = glm::dot(origin, origin) - sphere.Radius * sphere.Radius;

    float discriminant = b * b - 4.0f * a * c;
    if (discriminant < 0.0f)
        continue;

    // float t0 = (-b + glm::sqrt(discriminant)) / (2.0f * a); // Second hit distance (currently unused)
    float closestT = (-b - glm::sqrt(discriminant)) / (2.0f * a);
    if (closestT < hitDistance)
    {
        hitDistance = closestT;
        closestSphere = &sphere;
    }
}`}</Code>
      <p>
        Only the minus root is used. <Tex>{r`\ca{a}`}</Tex> is positive (it is the squared length of the direction), so{' '}
        <Tex>{r`(-\cb{b} - \sqrt{\Delta}) / 2\ca{a}`}</Tex> is always the smaller of the two: the point where the ray
        enters the sphere, which is the side the camera sees. The plus root, where it leaves, is still there in a
        comment.
      </p>

      <h3>A worked example, in 2D</h3>
      <p>
        The same algebra works in two dimensions, where a sphere is a circle and you can draw it. Take a circle of
        radius 2 at the origin and a ray starting at <Tex>{r`\vO = (-3, -3)`}</Tex> heading in direction{' '}
        <Tex>{r`\vd = (1, 1)`}</Tex>, straight along the line <Tex>{r`y = x`}</Tex>:
      </p>
      <Eq>{r`\begin{aligned}
\ca{a} &= 1^2 + 1^2 = 2 \\
\cb{b} &= 2\,\big((-3)(1) + (-3)(1)\big) = -12 \\
\cc{c} &= (-3)^2 + (-3)^2 - 2^2 = 14 \\
\Delta &= (-12)^2 - 4 \cdot 2 \cdot 14 = 144 - 112 = 32 \\
t &= \frac{12 \pm \sqrt{32}}{4} = 3 \pm \sqrt{2}
\end{aligned}`}</Eq>
      <p>
        So <Tex>{r`t_0 \approx 1.59`}</Tex> and <Tex>{r`t_1 \approx 4.41`}</Tex>, and putting those back into{' '}
        <Tex>{r`\vP(t)`}</Tex> gives the two crossing points, <Tex>{r`(-1.41, -1.41)`}</Tex> and{' '}
        <Tex>{r`(1.41, 1.41)`}</Tex>, which are <Tex>{r`(\pm\sqrt2, \pm\sqrt2)`}</Tex>. This <Tex>{r`\vd`}</Tex>{' '}
        isn&apos;t normalized (its length is <Tex>{r`\sqrt2`}</Tex>), so here <Tex>{r`t`}</Tex> counts steps of{' '}
        <Tex>{r`\vd`}</Tex> rather than distance, but the crossing points come out the same either way. Try it below.
        The numbers on the left are what <code>TraceRay</code> computes for each sphere, minus the <Tex>{r`z`}</Tex>{' '}
        terms.
      </p>

      <CircleGraph
        tex={{
          circle: <Tex>{r`x^2 + y^2 = r^2`}</Tex>,
          ray: <Tex>{r`\vP(t) = \vO + t\,\vd`}</Tex>,
          point: <Tex>{r`\vP(t)`}</Tex>,
          a: <Tex>{r`\ca{a} = \vd\cdot\vd`}</Tex>,
          b: <Tex>{r`\cb{b} = 2\,\vO\cdot\vd`}</Tex>,
          c: <Tex>{r`\cc{c} = \vO\cdot\vO - r^2`}</Tex>,
          disc: <Tex>{r`\Delta = \cb{b}^2 - 4\ca{a}\cc{c}`}</Tex>,
          t0: <Tex>{r`t_0 = (-\cb{b} - \sqrt{\Delta})\,/\,2\ca{a}`}</Tex>,
          t1: <Tex>{r`t_1 = (-\cb{b} + \sqrt{\Delta})\,/\,2\ca{a}`}</Tex>
        }}
      />
      <p>
        Slide the ray up from <em>Two hits</em> and the two points move together, meet at{' '}
        <Tex>{r`y = x + 2\sqrt2`}</Tex> where <Tex>{r`\Delta = 0`}</Tex>, and vanish once <Tex>{r`\Delta`}</Tex> turns
        negative. Drag <Tex>{r`t`}</Tex> along the ray and watch <Tex>{r`x^2 + y^2`}</Tex> pass through{' '}
        <Tex>{r`r^2`}</Tex> at exactly <Tex>{r`t_0`}</Tex> and <Tex>{r`t_1`}</Tex>. Then try <em>Circle behind</em>:
        we&apos;ll come back to that one.
      </p>

      <h2 id="closest">The closest hit wins</h2>
      <p>
        With more than one sphere, a ray can pass through several. The loop keeps the hit with the smallest{' '}
        <Tex>{r`t`}</Tex>, starting from the largest possible float so that any real hit beats it:
      </p>
      <Code file="Renderer.cpp · TraceRay">{`const Sphere* closestSphere = nullptr;
float hitDistance = std::numeric_limits<float>::max();`}</Code>
      <p>
        That one comparison is what lets the magenta sphere hide part of the blue one. The ray through the middle of the
        image hits the magenta sphere at <Tex>{r`t = 2.5`}</Tex> and, further on, crosses the blue sphere at{' '}
        <Tex>{r`t \approx 6.88`}</Tex>; 2.5 is smaller, so the pixel is magenta. In the 3D view, the readout under the
        canvas shows this happening ray by ray. If no sphere is hit at all, <code>TraceRay</code> returns black.
      </p>

      <h2 id="shading">How bright is the hit?</h2>
      <p>
        Knowing <em>what</em> a ray hits gives the pixel its colour, but a sphere filled with one flat colour looks like
        a disc. What makes it look round is shading: parts of the surface that face the light are bright, and parts that
        turn away get darker. That needs three things.
      </p>
      <p>
        <strong>The hit point.</strong> Put <Tex>{r`t`}</Tex> back into the ray. The code keeps working in the
        sphere&apos;s own coordinates, where the centre is at the origin:
      </p>
      <Eq>{r`\vh = (\vO - \vC) + t\,\vd`}</Eq>
      <p>
        <strong>The normal</strong>, the direction the surface faces at that point. On a sphere it points straight out
        from the centre, and since the centre is at the origin, the normal is just the hit point made one unit long:
      </p>
      <Eq>{r`\vn = \frac{\vh}{\lVert\vh\rVert}`}</Eq>
      <p>
        <strong>The light.</strong> There is one, a directional light like the sun, shining in the direction{' '}
        <Tex>{r`\vL = \operatorname{normalize}(-1, -1, -1)`}</Tex>. That is the way the light <em>travels</em>: to the
        left, downwards and away from the camera. So it comes from the upper right, on the camera&apos;s side, and{' '}
        <Tex>{r`-\vL`}</Tex> points back towards it.
      </p>
      <p>
        The brightness is the cosine of the angle <Tex>{r`\theta`}</Tex> between the normal and the way back to the
        light. For two unit vectors, that is just their dot product:
      </p>
      <Eq where="Renderer::TraceRay">{r`\text{brightness} = \max\!\big(\vn\cdot(-\vL),\; 0\big) = \max(\cos\theta,\; 0), \qquad \text{colour} = \text{albedo} \times \text{brightness}`}</Eq>
      <p>
        When the surface faces the light head-on, <Tex>{r`\vn`}</Tex> and <Tex>{r`-\vL`}</Tex> line up, and the
        brightness is 1. As the surface turns away, it falls, reaching 0 at 90°. Past that the dot product goes
        negative, which would mean negative light, so <code>max</code> clamps it to black. This is{' '}
        <strong>Lambert&apos;s cosine law</strong>. A patch of surface tilted away from the light catches less of it,
        the same way a sheet of paper held edge-on to the sun barely gets lit.
      </p>
      <ShadingDemo />
      <Code file="Renderer.cpp · the end of TraceRay">{`glm::vec3 origin = ray.Origin - closestSphere->Position;
glm::vec3 hitPoint = origin + ray.Direction * hitDistance;
glm::vec3 normal = glm::normalize(hitPoint);

glm::vec3 lightDir = glm::normalize(glm::vec3(-1, -1, -1));
float lightIntensity = glm::max(glm::dot(normal, -lightDir), 0.0f); // == cos(angle)

glm::vec3 sphereColor = closestSphere->Albedo;
sphereColor *= lightIntensity;
return glm::vec4(sphereColor, 1.0f);`}</Code>
      <p>
        Notice what isn&apos;t there: the code never checks whether anything is <em>between</em> the hit point and the
        light. There are no shadows, so a sphere sitting behind another is lit as if it were alone.
      </p>
      <Shot
        src="/blog/ray-tracing/magenta-sphere.webp"
        w={845}
        h={809}
        alt="A magenta sphere on a black background, brightest at the upper right and fading to black at the lower left"
      >
        <b>My render</b> · the magenta sphere, up close. Full colour at the upper right, where the surface faces the
        light, fading to black along the lower left, where it turns away.
      </Shot>

      <h2 id="pixel">Writing the pixel</h2>
      <p>
        <code>TraceRay</code> returns a colour as four floats from 0 to 1: red, green, blue and alpha (opacity, always 1
        here). <code>Render</code> clamps them to that range to be safe, then packs them into the format the image
        stores, one 32-bit integer per pixel with 8 bits for each channel:
      </p>
      <Code file="Renderer.cpp">{`static uint32_t ConvertToRGBA(const glm::vec4& color)
{
    uint8_t r = (uint8_t)(color.r * 255.0f);
    uint8_t g = (uint8_t)(color.g * 255.0f);
    uint8_t b = (uint8_t)(color.b * 255.0f);
    uint8_t a = (uint8_t)(color.a * 255.0f);

    uint32_t result = (a << 24) | (b << 16) | (g << 8) | r;
    return result;
}`}</Code>
      <RgbaBytes />
      <p>
        Putting alpha in the top byte and red in the bottom one looks backwards, but it comes out right in memory, as
        the figure shows. Once every pixel is written, <code>SetData</code> copies the whole array into a texture on the
        GPU, and the Viewport panel draws it with <code>ImGui::Image</code>.
      </p>
      <p>
        One last detail explains the bottom-row-first order. Row 0 is the <em>bottom</em> of the view, because{' '}
        <Tex>{r`y = 0`}</Tex> gave <Tex>{r`v = -1`}</Tex>. Textures are drawn top row first, so the Viewport flips the
        texture coordinates, from (0, 1) to (1, 0) instead of (0, 0) to (1, 1), to draw the picture the right way up:
      </p>
      <Code file="WalnutApp.cpp">{`ImGui::Image(image->GetDescriptorSet(), { (float)image->GetWidth(), (float)image->GetHeight() },
    ImVec2(0, 1), ImVec2(1, 0));`}</Code>

      <h2 id="running">Running it</h2>
      <ol className="bp-steps">
        <li>
          <b>Install the tools.</b> Visual Studio 2022 or newer with the C++ desktop workload, and the{' '}
          <a href="https://vulkan.lunarg.com/" target="_blank" rel="noopener">
            Vulkan SDK
          </a>
          . It runs on Windows 10 and 11.
        </li>
        <li>
          <b>Clone with submodules.</b> <code>git clone --recursive https://github.com/Bugitoy/RayTracing</code>. The{' '}
          <code>--recursive</code> pulls in Walnut and the libraries it vendors.
        </li>
        <li>
          <b>Generate the solution.</b> Run <code>scripts/Setup.bat</code>. It runs premake, which ships inside Walnut,
          and writes <code>RayTracing.sln</code>.
        </li>
        <li>
          <b>Build and run.</b> Open the solution, switch to the Release configuration (Debug is far slower, since every
          ray goes through unoptimised maths), and press F5.
        </li>
      </ol>
      <p>
        In the app, hold the right mouse button to fly around. The Scene panel has a position, radius and colour for
        each sphere; since the image is traced again every frame, every change shows up immediately.
      </p>

      <h2 id="limits">What this version can’t do</h2>
      <ul>
        <li>
          <strong>Hits behind the camera still count.</strong> <code>TraceRay</code> keeps the smallest{' '}
          <Tex>{r`t`}</Tex> but never checks that it&apos;s positive. A sphere entirely behind the camera has two
          negative roots, so it still gets drawn, and because a negative <Tex>{r`t`}</Tex> is smaller than any positive
          one, it even wins over spheres in front. The <em>Circle behind</em> case in the graph shows it. The same thing
          happens with the camera inside a sphere, where the entry point is behind. The fix is one condition:{' '}
          <code>if (closestT &gt; 0.0f &amp;&amp; closestT &lt; hitDistance)</code>.
        </li>
        <li>
          <strong>One ray per pixel</strong> gives hard, stair-stepped edges. Smoothing them (anti-aliasing) means
          averaging several rays per pixel, each through a slightly different spot.
        </li>
        <li>
          <strong>One thread, every frame.</strong> The whole image is traced on a single CPU core, every frame, even
          when nothing has moved.
        </li>
        <li>
          <strong>One fixed light, no shadows and no reflections.</strong> Every ray stops at the first thing it hits,
          so light never bounces from one surface to another.
        </li>
        <li>
          <strong>A small one:</strong> because the directions are normalized, <Tex>{r`\ca{a}`}</Tex> is always 1. The
          code computes it anyway, which keeps <code>TraceRay</code> correct for directions of any length.
        </li>
      </ul>

      <h2 id="next">Where I took it next</h2>
      <p>
        After this version I kept going. Each sphere got a <strong>material</strong> (an albedo, roughness, a metallic
        value, and an emission colour and power), the floor became a huge sphere of radius 100 that the others rest on,
        and rays stopped ending at the first hit. Instead they <strong>bounce</strong>: from each hit a new ray sets off
        in a new direction, the surface tints whatever light comes back along it, and any light the surface gives off
        itself is added in. That is the step from ray tracing to <strong>path tracing</strong>.
      </p>
      <Shot
        src="/blog/ray-tracing/glowing-spheres.webp"
        w={1400}
        h={1071}
        alt="The ray tracer's window: a Scene panel of sphere positions and materials beside a render of a glowing yellow sphere lighting a dark sphere and the floor beside it"
      >
        <b>My later version</b> · path tracing with materials. The orange sphere glows with emission power 2.0 and is
        the only light in the scene.
      </Shot>
      <p>
        With a black sky, the glowing sphere is the only source of light. Everything else you can see is lit because a
        ray that hit it bounced and found the glowing sphere: the floor beneath it, and the side of its neighbour that
        faces it. Its emission colour (204, 128, 51), about (0.8, 0.5, 0.2), times a power of 2 is (1.6, 1.0, 0.4).
        Clamped to the screen&apos;s range of 0 to 1, that becomes (1, 1, 0.4), and the pixels in the middle of the
        sphere are exactly that, (255, 255, 102): that is why an orange light looks pale yellow. The grain comes from
        the bounces. Their directions are random, so a single frame is noisy, and averaging many frames smooths it out.
      </p>
      <p>Next, I want to put a version of this tracer right here on the page, running live in your browser.</p>
    </>
  );
}
