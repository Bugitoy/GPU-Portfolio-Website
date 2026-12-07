import { Code, Note, Toc } from '../_study-talk/ui';
import { Eq } from '../_ray-tracing/Tex';
import { ComputationGraph } from './diagrams';

// "Give Me 1 Hour, You Will Build and Train a Neural Network From Scratch": the README of
// https://github.com/Bugitoy/Pytorch-Tutorial, as written. Only the presentation is the blog's.

const r = String.raw;

export function PytorchTutorialPost() {
  return (
    <>
      <Note label="From GitHub">
        This post is the guide from my{' '}
        <a href="https://github.com/Bugitoy/Pytorch-Tutorial" target="_blank" rel="noopener">
          Pytorch-Tutorial repository
        </a>
        .
      </Note>

      <Toc
        items={[
          ['intro', 'Intro'],
          ['part-1', 'Part 1: The Core Data Structure - torch.Tensor'],
          ['part-2', 'Part 2: The Engine of Autograd - requires_grad'],
          ['part-3', 'Part 3: Basic Mathematical & Reduction Operations'],
          ['part-4', 'Part 4: Advanced Indexing & Selection Primitives'],
          ['part-5', 'Part 5: The Forward Pass - Manually Making a Prediction'],
          ['part-6', 'Part 6: The Backward Pass - Calculating Gradients'],
          ['part-7', 'Part 7: The Training Loop - Gradient Descent From Scratch'],
          ['part-8', 'Part 8: Professional Building Blocks - torch.nn Layers'],
          ['part-9', 'Part 9: Assembling Models & The Professional Training Loop'],
          ['part-10', 'Part 10: The Big Picture - From Our Model to an LLM']
        ]}
      />

      <h2 id="intro">Intro</h2>
      <p>
        You&apos;ve seen PyTorch code. Maybe in a research paper or a tutorial. You saw <code>model.train()</code>,{' '}
        <code>loss.backward()</code>, and <code>optimizer.step()</code>.
      </p>
      <p>
        You wondered what they actually <em>do</em>.
      </p>
      <p>
        Maybe you tried to read the documentation. Got hit with a wall of classes. <code>nn.Module</code>,{' '}
        <code>torch.optim</code>, computation graphs. It felt like opaque, magical black boxes.
      </p>
      <p>
        <strong>
          Here&apos;s the truth: They&apos;re not black boxes. They are elegant wrappers for the linear algebra and
          calculus you already know.
        </strong>
      </p>
      <p>
        The entire deep learning training process, from the simplest model to a giant LLM, is just a five-step
        algorithm. That&apos;s it. Everything else is just an implementation detail.
      </p>
      <ul>
        <li>
          The <code>nn.Linear</code> layer? It&apos;s just <code>{'X @ W + b'}</code>.
        </li>
        <li>
          The loss function? Just a formula to measure error, like <code>{'torch.mean((y - y_hat)**2)'}</code>.
        </li>
        <li>
          The magical <code>loss.backward()</code>? It&apos;s just your old friend, the chain rule (backpropagation),
          automated.
        </li>
        <li>
          The <code>optimizer.step()</code>? It&apos;s just the gradient descent update rule:{' '}
          <code>{'W -= learning_rate * W.grad'}</code>.
        </li>
      </ul>
      <p>
        <strong>
          In this guide, we&apos;ll implement the raw math first, then use PyTorch&apos;s professional tools.
        </strong>
      </p>
      <p>
        You&apos;ll see <em>why</em> the tools exist by first doing the work manually. Once you&apos;ve implemented the
        raw math, the professional code becomes obvious—just a clean, powerful way to organize what you&apos;ve already
        built.
      </p>
      <p>
        <strong>And it all boils down to these 5 steps.</strong>
      </p>
      <p>
        Master this five-step loop, and you can understand the training code for any model, from a simple regression to
        a state-of-the-art Large Language Model.
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Step</th>
              <th>Concept (Math)</th>
              <th>From Scratch (Raw Tensors)</th>
              <th>
                Professional (<code>torch.nn</code>)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>1. Prediction</strong>
              </td>
              <td>
                Make a prediction: <br /> <code>{'ŷ = f(X, θ)'}</code>
              </td>
              <td>
                <code>{'y_hat = X @ W + b'}</code>
              </td>
              <td>
                <code>y_hat = model(X)</code>
              </td>
            </tr>
            <tr>
              <td>
                <strong>2. Loss Calc</strong>
              </td>
              <td>
                Quantify the error: <br /> <code>{'L = Loss(ŷ, y)'}</code>
              </td>
              <td>
                <code>{'loss = torch.mean((y_hat - y)**2)'}</code>
              </td>
              <td>
                <code>loss = criterion(y_hat, y)</code>
              </td>
            </tr>
            <tr>
              <td>
                <strong>3. Gradient Calc</strong>
              </td>
              <td>
                Find the slope of the loss: <br /> <code>{'∇_θ L'}</code>
              </td>
              <td>
                <code>loss.backward()</code>
              </td>
              <td>
                <code>loss.backward()</code>
              </td>
            </tr>
            <tr>
              <td>
                <strong>4. Param Update</strong>
              </td>
              <td>
                Step down the slope: <br /> <code>{'θ_t+1 = θ_t - η * ∇_θ L'}</code>
              </td>
              <td>
                <code>{'W -= lr * W.grad'}</code>
              </td>
              <td>
                <code>optimizer.step()</code>
              </td>
            </tr>
            <tr>
              <td>
                <strong>5. Gradient Reset</strong>
              </td>
              <td>Reset for the next loop.</td>
              <td>
                <code>W.grad.zero_()</code>
              </td>
              <td>
                <code>optimizer.zero_grad()</code>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Even better—this loop is universal. The <code>model</code> in Step 1 might become a massive Transformer, and the{' '}
        <code>optimizer</code> in Step 4 might be a fancy one like Adam, but the fundamental five-step logic{' '}
        <strong>never changes</strong>.
      </p>
      <p>
        This isn&apos;t an analogy. The <code>nn.Linear</code> layer used in LLMs is the <em>exact same</em>{' '}
        <code>{'X @ W + b'}</code> operation you will build in Part 2. The Feed-Forward Network inside a Transformer is
        the <em>exact same</em> stack of layers you will build in Part 4. You are learning the literal, fundamental
        building blocks of modern AI.
      </p>
      <p>
        Give me one hour. We&apos;ll build your understanding from the ground up. Raw math, real code, and a clear path
        to the professional tools.
      </p>
      <p>Ready? Let&apos;s begin.</p>
      <h2 id="part-1">
        Part 1: The Core Data Structure - <code>torch.Tensor</code>
      </h2>
      <p>
        Welcome to PyTorch! Everything we do—from loading data to defining complex neural networks—will be built on one
        core object: the <code>torch.Tensor</code>.
      </p>
      <p>
        <strong>The Analogy:</strong> Think of a <code>Tensor</code> as the fundamental building block, the basic
        &quot;noun&quot; of the PyTorch language. It&apos;s a multi-dimensional array, very similar to a NumPy array,
        but with special powers for deep learning that we will unlock step-by-step.
      </p>
      <p>
        Our goal in this section is to master this single, crucial object: how to create it and how to understand its
        properties.
      </p>
      <h3 id="s1-1">1.1. The Three Common Patterns for Creating Tensors</h3>
      <p>
        There are many ways to create a tensor, but they generally fall into three common patterns you&apos;ll see
        everywhere.
      </p>
      <h4>Pattern 1: Direct Creation from Existing Data</h4>
      <p>
        This is the most straightforward. You have a Python list of numbers, and you want to convert it into a PyTorch
        tensor using <code>torch.tensor()</code>.
      </p>
      <Code lang="python">{`import torch

# Input: A standard Python list
data = [[1, 2, 3], [4, 5, 6]]
my_tensor = torch.tensor(data)

print(my_tensor)`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`tensor([[1, 2, 3],
        [4, 5, 6]])`}</Code>
      <hr />
      <h4>Pattern 2: Creation from a Desired Shape</h4>
      <p>
        This is extremely common when building models. You don&apos;t know the exact values for your weights yet, but
        you know the dimensions (shape) you need.
      </p>
      <ul>
        <li>
          <code>torch.ones()</code> or <code>torch.zeros()</code>: Fills the tensor with <code>1</code>s or{' '}
          <code>0</code>s.
        </li>
        <li>
          <code>torch.randn()</code>: Fills the tensor with random numbers from a standard normal distribution.{' '}
          <strong>This is the standard way to initialize a model&apos;s weights.</strong>
        </li>
      </ul>
      <Code lang="python">{`# Input: A shape tuple (2 rows, 3 columns)
shape = (2, 3)

# Create tensors with this shape
ones = torch.ones(shape)
zeros = torch.zeros(shape)
random = torch.randn(shape)

print(f"Ones Tensor:\\n {ones}\\n")
print(f"Zeros Tensor:\\n {zeros}\\n")
print(f"Random Tensor:\\n {random}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Ones Tensor:
 tensor([[1., 1., 1.],
        [1., 1., 1.]])

Zeros Tensor:
 tensor([[0., 0., 0.],
        [0., 0., 0.]])

Random Tensor:
 tensor([[ 0.3815, -0.9388,  1.6793],
        [-0.3421,  0.5898,  0.3609]])`}</Code>
      <hr />
      <h4>Pattern 3: Creation by Mimicking Another Tensor&apos;s Properties</h4>
      <p>
        Often, you have an existing tensor and you need to create a new one that has the{' '}
        <em>exact same shape, data type, and is on the same device</em>. Instead of manually copying these properties,
        PyTorch provides handy <code>_like</code> functions.
      </p>
      <Code lang="python">{`# Input: A 'template' tensor
template = torch.tensor([[1, 2], [3, 4]])

# Create new tensors with the same properties as the template
ones_like = torch.ones_like(template)
rand_like = torch.randn_like(template, dtype=torch.float) # dtype can be overridden

print(f"Template Tensor:\\n {template}\\n")
print(f"Ones_like Tensor:\\n {ones_like}\\n")
print(f"Randn_like Tensor:\\n {rand_like}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Template Tensor:
 tensor([[1, 2],
        [3, 4]])

Ones_like Tensor:
 tensor([[1, 1],
        [1, 1]])

Randn_like Tensor:
 tensor([[-1.1713, -0.2032],
        [ 0.3391, -0.8267]])`}</Code>
      <h3 id="s1-2">1.2. What&apos;s Inside a Tensor? Shape, Type, and Device</h3>
      <p>
        Every tensor has attributes that describe its metadata. The three you will use constantly are{' '}
        <code>.shape</code>, <code>.dtype</code>, and <code>.device</code>.
      </p>
      <Code lang="python">{`# Let's create a tensor to inspect
tensor = torch.randn(2, 3)

print(f"Shape of tensor: {tensor.shape}")
print(f"Datatype of tensor: {tensor.dtype}")
print(f"Device tensor is stored on: {tensor.device}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Shape of tensor: torch.Size([2, 3])
Datatype of tensor: torch.float32
Device tensor is stored on: cpu`}</Code>
      <p>Let&apos;s break these down:</p>
      <ul>
        <li>
          <strong>
            <code>.shape</code>
          </strong>
          : This is a tuple that describes the dimensions of the tensor. <code>torch.Size([2, 3])</code> tells us
          it&apos;s a 2D tensor with 2 rows and 3 columns. This is the most important attribute for debugging your
          models. Mismatched shapes are the #1 source of errors in PyTorch.
        </li>
        <li>
          <strong>
            <code>.device</code>
          </strong>
          : This tells you where the tensor&apos;s data is physically stored. By default, it&apos;s on the{' '}
          <code>cpu</code>. If you have a compatible GPU, you can move it there (<code>{'.to("cuda")'}</code>) for
          massive speedups.
        </li>
        <li>
          <strong>
            <code>.dtype</code>
          </strong>
          : This describes the data type of the numbers inside the tensor. Notice it defaulted to{' '}
          <code>torch.float32</code>. This is not an accident, and it&apos;s critically important.
        </li>
      </ul>
      <h4>
        A Quick but Critical Note on <code>dtype</code>
      </h4>
      <p>
        Why <code>torch.float32</code> and not just regular integers (<code>int64</code>)? The answer is{' '}
        <strong>gradients</strong>.
      </p>
      <p>
        Gradient descent, the engine of deep learning, works by making tiny, continuous adjustments to a model&apos;s
        weights. These adjustments are fractional numbers (like <code>-0.0012</code>), which require a floating-point
        data type. You can&apos;t nudge a parameter from <code>3</code> to <code>3.001</code> if your data type only
        allows whole numbers.
      </p>
      <p>
        <strong>Key Takeaway:</strong>
      </p>
      <ul>
        <li>
          Model parameters (weights and biases) <strong>must</strong> be a float type (<code>float32</code> is the
          standard).
        </li>
        <li>
          Data that represents categories or counts (like word IDs) can be integers (<code>int64</code>).
        </li>
      </ul>
      <hr />
      <p>
        We now know what a <code>torch.Tensor</code> is and how to create one using three common patterns. We&apos;ve
        essentially learned about the raw material.
      </p>
      <p>
        Now, let&apos;s explore the single most important switch that turns this simple data container into a core
        component of a dynamic learning machine. Let&apos;s move on to <strong>Part 2: The Engine of Autograd</strong>.
      </p>
      <h2 id="part-2">
        Part 2: The Engine of Autograd - <code>requires_grad</code>
      </h2>
      <p>
        In Part 1, we learned that tensors are containers for numbers. But their real power comes from a system called{' '}
        <strong>Autograd</strong>, which stands for automatic differentiation. This is PyTorch&apos;s built-in gradient
        calculator.
      </p>
      <p>
        <strong>The Analogy:</strong> If a tensor is the &quot;noun&quot; in PyTorch, then Autograd is the &quot;nervous
        system.&quot; It connects all the operations and allows signals (gradients) to flow backward through the system,
        enabling learning.
      </p>
      <p>
        Our goal here is to understand the <em>one simple switch</em> that activates this nervous system.
      </p>
      <h3 id="s2-1">
        2.1. The &quot;Magic Switch&quot;: <code>requires_grad=True</code>
      </h3>
      <p>
        By default, PyTorch assumes a tensor is just static data. To tell it that a tensor is a learnable parameter
        (like a model&apos;s weight or bias), you must set its <code>requires_grad</code> attribute to <code>True</code>
        .
      </p>
      <p>This is the most important setting in all of PyTorch. It tells Autograd:</p>
      <blockquote>
        <p>
          &quot;This is a parameter my model will learn. From now on, track every single operation that happens to
          it.&quot;
        </p>
      </blockquote>
      <Code lang="python">{`# A standard data tensor (we don't need to calculate gradients for our input data)
x_data = torch.tensor([[1., 2.], [3., 4.]])
print(f"Data tensor requires_grad: {x_data.requires_grad}\\n")

# A parameter tensor (we need to learn this, so we need gradients)
w = torch.tensor([[1.0], [2.0]], requires_grad=True)
print(f"Parameter tensor requires_grad: {w.requires_grad}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Data tensor requires_grad: False

Parameter tensor requires_grad: True`}</Code>
      <h3 id="s2-2">2.2. The Computation Graph: How PyTorch Remembers</h3>
      <p>
        Once you set <code>requires_grad=True</code>, PyTorch starts building a <strong>computation graph</strong>{' '}
        behind the scenes. Think of it as a history of all the operations. Every time you perform an operation on a
        tensor that requires gradients, PyTorch adds a new node to this graph.
      </p>
      <p>
        Let&apos;s build a simple one. We&apos;ll compute <code>{'z = x * y'}</code> where <code>y = a + b</code>.
      </p>
      <Code lang="python">{`# Three parameter tensors that we want to learn
a = torch.tensor(2.0, requires_grad=True)
b = torch.tensor(3.0, requires_grad=True)
x = torch.tensor(4.0, requires_grad=True)

# First operation: y = a + b
y = a + b

# Second operation: z = x * y
z = x * y

print(f"Result of a + b: {y}")
print(f"Result of x * y: {z}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Result of a + b: 5.0
Result of x * y: 20.0`}</Code>
      <p>
        The math is simple. But behind the scenes, PyTorch has built a graph connecting <code>a</code>, <code>b</code>,{' '}
        <code>x</code>, <code>y</code>, and <code>z</code>.
      </p>
      <h3 id="s2-3">
        2.3. Peeking Under the Hood: The <code>.grad_fn</code> Attribute
      </h3>
      <p>
        How can we prove this graph exists? Every tensor that is the result of an operation on a{' '}
        <code>requires_grad</code> tensor will have a special attribute called <code>.grad_fn</code>. This attribute is
        a &quot;breadcrumb&quot; that points to the function that created it.
      </p>
      <p>Let&apos;s inspect the tensors from our previous example.</p>
      <Code lang="python">{`# z was created by multiplication
print(f"grad_fn for z: {z.grad_fn}")

# y was created by addition
print(f"grad_fn for y: {y.grad_fn}")

# a was created by the user, not by an operation, so it has no grad_fn
print(f"grad_fn for a: {a.grad_fn}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`grad_fn for z: <MulBackward0 object at 0x10f7d3d90>
grad_fn for y: <AddBackward0 object at 0x10f7d3d90>
grad_fn for a: None`}</Code>
      <p>
        This is the tangible proof of the computation graph. PyTorch knows <code>z</code> came from a multiplication (
        <code>MulBackward0</code>) and <code>y</code> came from an addition (<code>AddBackward0</code>). When we later
        ask it to compute gradients, it will use this information to trace its way backward through the graph using the
        chain rule.
      </p>
      <h3 id="s2-4">2.4. Visualizing the Graph</h3>
      <p>
        Here is what the graph we just created looks like. The <code>grad_fn</code> is the &quot;arrow&quot; leading to
        each new tensor.
      </p>
      <ComputationGraph />
      <hr />
      <p>
        We have now learned how to activate PyTorch&apos;s &quot;nervous system&quot; by setting{' '}
        <code>requires_grad=True</code>. This allows PyTorch to build a computation graph and remember the history of
        all operations.
      </p>
      <p>
        We have built the network of roads. In the next parts, we&apos;ll learn the common operations (the
        &quot;verbs&quot;) and then see how to send the gradient signal flowing backward along these roads to enable
        learning. Let&apos;s move on to <strong>Part 3: Basic Mathematical &amp; Reduction Operations</strong>.
      </p>
      <h2 id="part-3">Part 3: Basic Mathematical &amp; Reduction Operations</h2>
      <p>
        We have our <code>Tensor</code> (the noun) and <code>Autograd</code> (the nervous system). Now we need{' '}
        <strong>operations</strong> (the verbs) to describe the calculations our model will perform. In deep learning,
        the vast majority of these operations are surprisingly simple: matrix multiplications and aggregations.
      </p>
      <p>
        Our goal is to master these core verbs and, most importantly, the critical <code>dim</code> argument that
        controls how they work.
      </p>
      <h3 id="s3-1">
        3.1. Mathematical Operations: <code>{'*'}</code> vs. <code>{'@'}</code>
      </h3>
      <p>
        This is the single most common point of confusion for beginners. PyTorch has two very different kinds of
        multiplication.
      </p>
      <p>
        <strong>
          1. Element-wise Multiplication (<code>{'*'}</code>)
        </strong>{' '}
        This operation multiplies elements in the same position. It&apos;s like overlaying two tensors and multiplying
        the corresponding cells. The tensors <strong>must have the same shape</strong>.
      </p>
      <Code lang="python">{`a = torch.tensor([[1, 2], [3, 4]])
b = torch.tensor([[10, 20], [30, 40]])

# Calculation: [[1*10, 2*20], [3*30, 4*40]]
element_wise_product = a * b

print(f"Tensor a:\\n {a}\\n")
print(f"Tensor b:\\n {b}\\n")
print(f"Element-wise Product (a * b):\\n {element_wise_product}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Tensor a:
 tensor([[1, 2],
        [3, 4]])

Tensor b:
 tensor([[10, 20],
        [30, 40]])

Element-wise Product (a * b):
 tensor([[ 10,  40],
        [ 90, 160]])`}</Code>
      <hr />
      <p>
        <strong>
          2. Matrix Multiplication (<code>{'@'}</code>)
        </strong>{' '}
        This is the standard matrix product from linear algebra. It&apos;s the core operation of every{' '}
        <code>Linear</code> layer in a neural network. For <code>{'m1 @ m2'}</code>, the number of columns in{' '}
        <code>m1</code> must equal the number of rows in <code>m2</code>.
      </p>
      <Code lang="python">{`m1 = torch.tensor([[1, 2, 3], [4, 5, 6]])   # Shape: (2, 3)
m2 = torch.tensor([[7, 8], [9, 10], [11, 12]]) # Shape: (3, 2)

# Calculation for the first element: (1*7) + (2*9) + (3*11) = 58
matrix_product = m1 @ m2 # Resulting shape: (2, 2)

print(f"Matrix 1 (shape {m1.shape}):\\n {m1}\\n")
print(f"Matrix 2 (shape {m2.shape}):\\n {m2}\\n")
print(f"Matrix Product (m1 @ m2):\\n {matrix_product}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Matrix 1 (shape torch.Size([2, 3])):
 tensor([[1, 2, 3],
        [4, 5, 6]])

Matrix 2 (shape torch.Size([3, 2])):
 tensor([[ 7,  8],
        [ 9, 10],
        [11, 12]])

Matrix Product (m1 @ m2):
 tensor([[ 58,  64],
        [139, 154]])`}</Code>
      <h3 id="s3-2">3.2. Reduction Operations</h3>
      <p>
        A &quot;reduction&quot; is any operation that reduces the number of elements in a tensor, often by aggregating
        them. Examples include <code>sum()</code>, <code>mean()</code>, <code>max()</code>, and <code>min()</code>.
      </p>
      <Code lang="python">{`scores = torch.tensor([[10., 20., 30.], [5., 10., 15.]])

# By default, reductions apply to the entire tensor
total_sum = scores.sum()
average_score = scores.mean()

print(f"Scores Tensor:\\n {scores}\\n")
# Calculation: 10 + 20 + 30 + 5 + 10 + 15 = 90
print(f"Total Sum: {total_sum}")
# Calculation: 90 / 6 = 15
print(f"Overall Mean: {average_score}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Scores Tensor:
 tensor([[10., 20., 30.],
        [ 5., 10., 15.]])

Total Sum: 90.0
Overall Mean: 15.0`}</Code>
      <h3 id="s3-3">
        3.3. The <code>dim</code> Argument: The Most Important Detail
      </h3>
      <p>
        This is where reductions become powerful. The <code>dim</code> argument tells the function which dimension to{' '}
        <strong>collapse</strong>.
      </p>
      <p>A simple rule of thumb for 2D tensors:</p>
      <ul>
        <li>
          <code>dim=0</code>: Collapses the <strong>rows</strong> (operates &quot;vertically&quot; ⬇️).
        </li>
        <li>
          <code>dim=1</code>: Collapses the <strong>columns</strong> (operates &quot;horizontally&quot; ➡️).
        </li>
      </ul>
      <p>
        Let&apos;s use our <code>scores</code> tensor (2 students, 3 assignments) to see this.
      </p>
      <Code lang="python">{`scores = torch.tensor([[10., 20., 30.], [5., 10., 15.]])

# To get the sum FOR EACH ASSIGNMENT, we collapse the student dimension (dim=0)
# Calculation: [10+5, 20+10, 30+15]
sum_per_assignment = scores.sum(dim=0)

# To get the sum FOR EACH STUDENT, we collapse the assignment dimension (dim=1)
# Calculation: [10+20+30, 5+10+15]
sum_per_student = scores.sum(dim=1)

print(f"Original Scores:\\n {scores}\\n")
print(f"Sum per assignment (dim=0): {sum_per_assignment}")
print(f"Sum per student (dim=1):    {sum_per_student}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Original Scores:
 tensor([[10., 20., 30.],
        [ 5., 10., 15.]])

Sum per assignment (dim=0): tensor([15., 30., 45.])
Sum per student (dim=1):    tensor([60., 30.])`}</Code>
      <p>This table visualizes exactly what happened:</p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>
                <code>scores</code>
              </th>
              <th>Assignment 1</th>
              <th>Assignment 2</th>
              <th>Assignment 3</th>
              <th>
                <code>sum(dim=1)</code> ➡️
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Student 1</td>
              <td>10</td>
              <td>20</td>
              <td>30</td>
              <td>
                <strong>60</strong>
              </td>
            </tr>
            <tr>
              <td>Student 2</td>
              <td>5</td>
              <td>10</td>
              <td>15</td>
              <td>
                <strong>30</strong>
              </td>
            </tr>
            <tr>
              <td>
                <code>sum(dim=0)</code> ⬇️
              </td>
              <td>
                <strong>15</strong>
              </td>
              <td>
                <strong>30</strong>
              </td>
              <td>
                <strong>45</strong>
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Mastering the <code>dim</code> argument is essential for everything from calculating loss functions to
        implementing attention mechanisms.
      </p>
      <hr />
      <p>
        We now have the basic vocabulary of calculation and aggregation. We know how to multiply matrices and how to sum
        up results across specific dimensions.
      </p>
      <p>
        Now let&apos;s look at more advanced &quot;verbs&quot; for selecting and manipulating data. Let&apos;s move on
        to <strong>Part 4: Advanced Indexing &amp; Selection Primitives</strong>.
      </p>
      <h2 id="part-4">Part 4: Advanced Indexing &amp; Selection Primitives</h2>
      <p>
        If basic math ops are the &quot;verbs&quot; of PyTorch, then indexing primitives are the &quot;adverbs&quot; and
        &quot;prepositions&quot;—they let you specify <em>which</em> data to act upon with great precision.
      </p>
      <p>
        Our goal is to learn how to select data in increasingly sophisticated ways, moving from uniform block selection
        to dynamic, per-row lookups.
      </p>
      <h3 id="s4-1">4.1. Standard Indexing: The Basics</h3>
      <p>
        This works just like in Python lists or NumPy. It&apos;s for selecting uniform &quot;blocks&quot; of data, like
        entire rows or columns.
      </p>
      <Code lang="python">{`# A simple, easy-to-read tensor
x = torch.tensor([[0, 1, 2, 3],
                  [4, 5, 6, 7],
                  [8, 9, 10, 11]])

# Get the second row (at index 1)
row_1 = x[1]
print(f"Row 1: {row_1}\\n")

# Get the third column (at index 2)
col_2 = x[:, 2]
print(f"Column 2: {col_2}\\n")

# Get a specific element (row 1, column 3)
element_1_3 = x[1, 3]
print(f"Element at (1, 3): {element_1_3}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Row 1: tensor([4, 5, 6, 7])

Column 2: tensor([ 2,  6, 10])

Element at (1, 3): 7`}</Code>
      <h3 id="s4-2">4.2. Boolean Masking: Selection by Condition</h3>
      <p>
        Instead of using integer indices, you can use a boolean (True/False) tensor to select only the elements where
        the mask is <code>True</code>.
      </p>
      <Code lang="python">{`x = torch.tensor([[0, 1, 2, 3], [4, 5, 6, 7]])

# Step 1: Create the boolean mask
mask = x > 3
print(f"The Boolean Mask (x > 3):\\n {mask}\\n")

# Step 2: Apply the mask to the tensor
selected_elements = x[mask]
print(f"Selected elements: {selected_elements}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`The Boolean Mask (x > 3):
 tensor([[False, False, False, False],
        [ True,  True,  True,  True]])

Selected elements: tensor([4, 5, 6, 7])`}</Code>
      <p>
        <strong>Note:</strong> Boolean selection always returns a 1D tensor, as it pulls out only the matching values.
      </p>
      <h3 id="s4-3">
        4.3. Conditional Creation: <code>torch.where()</code>
      </h3>
      <p>
        This is the tensor equivalent of a ternary <code>if/else</code> statement. It creates a{' '}
        <strong>new tensor</strong> by choosing values from two other tensors based on a condition. The syntax is{' '}
        <code>torch.where(condition, value_if_true, value_if_false)</code>.
      </p>
      <Code lang="python">{`x = torch.tensor([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])

# Create a new tensor: if a value in x is > 4, use -1, otherwise use the original value
y = torch.where(x > 4, -1, x)

print(f"Original Tensor: {x}")
print(f"Result of where: {y}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Original Tensor: tensor([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
Result of where: tensor([ 0,  1,  2,  3,  4, -1, -1, -1, -1, -1])`}</Code>
      <h3 id="s4-4">4.4. Primitives for Finding the &quot;Best&quot; Items</h3>
      <p>After a model makes a prediction, we often need to find the item with the highest score.</p>
      <ul>
        <li>
          <code>torch.argmax()</code>: Finds the <strong>index</strong> of the single maximum value.
        </li>
        <li>
          <code>torch.topk()</code>: Finds the <code>k</code> largest <strong>values and their indices</strong>.
        </li>
      </ul>
      <Code lang="python">{`scores = torch.tensor([
    [10, 0, 5, 20, 1],  # Scores for item 0
    [1, 30, 2, 5, 0]   # Scores for item 1
])

# Find the index of the best score for each item
best_indices = torch.argmax(scores, dim=1)
# For row 0, max is 20 at index 3. For row 1, max is 30 at index 1.
print(f"Argmax indices: {best_indices}\\n")

# Find the top 3 scores and their indices for each item
top_values, top_indices = torch.topk(scores, k=3, dim=1)
print(f"Top 3 values:\\n {top_values}\\n")
print(f"Top 3 indices:\\n {top_indices}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Argmax indices: tensor([3, 1])

Top 3 values:
 tensor([[20, 10,  5],
        [30,  5,  2]])

Top 3 indices:
 tensor([[3, 0, 2],
        [1, 3, 2]])`}</Code>
      <h3 id="s4-5">
        4.5. Primitive for Dynamic Lookups: <code>torch.gather()</code>
      </h3>
      <p>This is the most advanced and powerful selection tool.</p>
      <p>
        <strong>The Problem:</strong> Standard indexing is for <em>uniform</em> selection (e.g., &quot;get column 2 for{' '}
        <em>all</em> rows&quot;). But what if you need to select a <strong>different column for each row</strong>?
      </p>
      <ul>
        <li>From row 0, get the element at column 2.</li>
        <li>From row 1, get the element at column 0.</li>
        <li>From row 2, get the element at column 3.</li>
      </ul>
      <p>
        <strong>The Solution:</strong> <code>torch.gather()</code> is purpose-built for this &quot;dynamic lookup.&quot;
        You provide an <code>index</code> tensor that acts as a personalized list of which element to grab from each
        row.
      </p>
      <Code lang="python">{`data = torch.tensor([
    [10, 11, 12, 13],  # row 0
    [20, 21, 22, 23],  # row 1
    [30, 31, 32, 33]   # row 2
])

# Our "personalized list" of column indices to select from each row
indices_to_select = torch.tensor([[2], [0], [3]])

# Gather from \`data\` along dim=1 (the column dimension)
selected_values = torch.gather(data, dim=1, index=indices_to_select)

print(f"Selected Values:\\n {selected_values}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Selected Values:
 tensor([[12],  # From row 0, we gathered the element at index 2
        [20],  # From row 1, we gathered the element at index 0
        [33]]) # From row 2, we gathered the element at index 3`}</Code>
      <p>
        This single, optimized operation avoids a slow Python <code>for</code> loop and is a cornerstone of many
        advanced model architectures.
      </p>
      <hr />
      <p>
        We have now learned a powerful set of verbs for calculation, aggregation, and selection. We have all the tools
        we need.
      </p>
      <p>
        It&apos;s time to put them together. Let&apos;s start building our neural network from scratch. Let&apos;s move
        on to <strong>Part 5: The Forward Pass - Manually Making a Prediction</strong>.
      </p>
      <h2 id="part-5">Part 5: The Forward Pass - Manually Making a Prediction</h2>
      <p>
        The <strong>&quot;Forward Pass&quot;</strong> is the process of taking input data and passing it{' '}
        <em>forward</em> through the model&apos;s layers to get an output, or prediction. It&apos;s the first step in
        our five-step training loop.
      </p>
      <p>
        <strong>The Analogy:</strong> Think of the forward pass as the model&apos;s &quot;guess.&quot; We show it a
        problem (the input <code>X</code>) and it gives us its current best answer (the prediction <code>{'ŷ'}</code>).
      </p>
      <p>
        Our goal is to implement a simple linear regression model&apos;s forward pass from scratch, using only the raw
        tensor operations we&apos;ve already learned.
      </p>
      <h3 id="s5-1">5.1. The Model: Simple Linear Regression</h3>
      <p>
        Our model&apos;s job is to learn the relationship between one input variable (<code>x</code>) and one output
        variable (<code>y</code>). The formula from linear algebra is our blueprint:
      </p>
      <p>
        <code>{'ŷ = XW + b'}</code>
      </p>
      <p>Where:</p>
      <ul>
        <li>
          <code>X</code> is our input data.
        </li>
        <li>
          <code>W</code> is the <strong>weight</strong> parameter.
        </li>
        <li>
          <code>b</code> is the <strong>bias</strong> parameter.
        </li>
        <li>
          <code>{'ŷ'}</code> (pronounced &quot;y-hat&quot;) is our model&apos;s <strong>prediction</strong>.
        </li>
      </ul>
      <p>
        Our goal is to find the best <code>W</code> and <code>b</code> to make <code>{'ŷ'}</code> as close to the true{' '}
        <code>y</code> as possible.
      </p>
      <h3 id="s5-2">5.2. The Setup: Creating Our Data</h3>
      <p>
        We don&apos;t have a real dataset, so let&apos;s create a synthetic one. We&apos;ll generate data that follows a
        clear pattern, and then see if our model can learn it. Let&apos;s create data that follows the line{' '}
        <code>y = 2x + 1</code>, with a little bit of random noise added.
      </p>
      <Code lang="python">{`# We'll create a "batch" of 10 data points
N = 10
# Each data point has 1 feature
D_in = 1
# The output for each data point is a single value
D_out = 1

# Create our input data X
# Shape: (10 rows, 1 column)
X = torch.randn(N, D_in)

# Create our true target labels y by applying the "true" function
# and adding some noise for realism
true_W = torch.tensor([[2.0]])
true_b = torch.tensor(1.0)
y_true = X @ true_W + true_b + torch.randn(N, D_out) * 0.1 # Add a little noise

print(f"Input Data X (first 3 rows):\\n {X[:3]}\\n")
print(f"True Labels y_true (first 3 rows):\\n {y_true[:3]}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Input Data X (first 3 rows):
 tensor([[-0.5186],
        [-0.2582],
        [-0.3378]])

True Labels y_true (first 3 rows):
 tensor([[-0.1030],
        [ 0.4491],
        [ 0.3340]])`}</Code>
      <h3 id="s5-3">5.3. The Parameters: The Model&apos;s &quot;Brain&quot;</h3>
      <p>
        Now, we create the parameters <code>W</code> and <code>b</code> that our model will learn. We initialize them
        with random values. Most importantly, we set <code>requires_grad=True</code> to tell PyTorch&apos;s Autograd
        engine to start tracking them.
      </p>
      <Code lang="python">{`# Initialize our parameters with random values
# Shapes must be correct for matrix multiplication: X(10,1) @ W(1,1) -> (10,1)
W = torch.randn(D_in, D_out, requires_grad=True)
b = torch.randn(1, requires_grad=True)

print(f"Initial Weight W:\\n {W}\\n")
print(f"Initial Bias b:\\n {b}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Initial Weight W:
 tensor([[0.4137]], requires_grad=True)

Initial Bias b:
 tensor([0.2882], requires_grad=True)`}</Code>
      <p>
        Our model&apos;s current &quot;knowledge&quot; is that the weight is <code>0.4137</code> and the bias is{' '}
        <code>0.2882</code>. This is completely random and wrong, but it&apos;s a starting point.
      </p>
      <h3 id="s5-4">5.4. The Implementation: From Math to Code</h3>
      <p>
        Now for the main event. We translate our mathematical formula <code>{'ŷ = XW + b'}</code> directly into a single
        line of PyTorch code.
      </p>
      <Code lang="python">{`# Perform the forward pass to get our first prediction
y_hat = X @ W + b

print(f"Shape of our prediction y_hat: {y_hat.shape}\\n")
print(f"Prediction y_hat (first 3 rows):\\n {y_hat[:3]}\\n")
print(f"True Labels y_true (first 3 rows):\\n {y_true[:3]}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Shape of our prediction y_hat: torch.Size([10, 1])

Prediction y_hat (first 3 rows):
 tensor([[ 0.0737],
        [ 0.1812],
        [ 0.1485]], grad_fn=<AddBackward0>)

True Labels y_true (first 3 rows):
 tensor([[-0.1030],
        [ 0.4491],
        [ 0.3340]])`}</Code>
      <p>Notice two things:</p>
      <ol>
        <li>
          The shape of <code>y_hat</code> is <code>(10, 1)</code>, which perfectly matches the shape of{' '}
          <code>y_true</code>. This is crucial.
        </li>
        <li>
          <code>y_hat</code> has a <code>{'grad_fn=<AddBackward0>'}</code>. This is Autograd at work! PyTorch has
          already built the computation graph, remembering that <code>y_hat</code> was created by adding the bias{' '}
          <code>b</code> to the result of the matrix multiplication <code>{'X @ W'}</code>.
        </li>
      </ol>
      <p>
        As expected, our initial predictions are terrible. They&apos;re nowhere near the true labels. This is because
        our <code>W</code> and <code>b</code> are random.
      </p>
      <p>
        We&apos;ve successfully made a guess. The next logical question is:{' '}
        <strong>
          how do we measure exactly <em>how wrong</em> our guess is?
        </strong>
      </p>
      <p>
        This leads us directly to the concept of the loss function. Let&apos;s move on to{' '}
        <strong>Part 6: The Backward Pass - Manually Calculating Gradients</strong>.
      </p>
      <h2 id="part-6">Part 6: The Backward Pass - Calculating Gradients</h2>
      <p>
        If the forward pass was the model&apos;s &quot;guess,&quot; the backward pass is the &quot;post-mortem
        analysis.&quot; We compare the guess to the truth, calculate how wrong we were, and then determine{' '}
        <em>exactly how to change each parameter</em> to be less wrong next time.
      </p>
      <p>
        <strong>The Analogy:</strong> Imagine you&apos;re tuning a complex radio with two knobs (<code>W</code> and{' '}
        <code>b</code>) to get a clear signal (the true <code>y</code>). The forward pass is listening to the current
        static (<code>y_hat</code>). The backward pass is figuring out which direction to turn each knob (
        <code>W.grad</code> and <code>b.grad</code>) to reduce the static.
      </p>
      <p>
        Our goal is to quantify our model&apos;s error and then use Autograd&apos;s magic to calculate the gradients—the
        direction of steepest ascent of the error.
      </p>
      <h3 id="s6-1">6.1. Defining Error: The Loss Function</h3>
      <p>
        We need a single number that tells us how &quot;wrong&quot; our predictions are. This is called the{' '}
        <strong>Loss</strong>. For regression, the most common loss function is the{' '}
        <strong>Mean Squared Error (MSE)</strong>.
      </p>
      <p>
        The formula is simple: <code>{'L = (1/N) * Σ(ŷ_i - y_i)²'}</code>
      </p>
      <p>
        In plain English: &quot;For every data point, find the difference between the prediction and the truth, square
        it, and then take the average of all these squared differences.&quot;
      </p>
      <p>
        Let&apos;s translate this directly into PyTorch code, using the <code>y_hat</code> from Part 5.
      </p>
      <Code lang="python">{`# y_hat is our prediction from the forward pass
# y_true is the ground truth
# Let's calculate the loss manually
error = y_hat - y_true
squared_error = error ** 2
loss = squared_error.mean()

print(f"Prediction (first 3):\\n {y_hat[:3]}\\n")
print(f"Truth (first 3):\\n {y_true[:3]}\\n")
print(f"Loss (a single number): {loss}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Prediction (first 3):
 tensor([[ 0.0737],
        [ 0.1812],
        [ 0.1485]], grad_fn=<SliceBackward0>)

Truth (first 3):
 tensor([[-0.1030],
        [ 0.4491],
        [ 0.3340]])

Loss (a single number): 1.6322047710418701`}</Code>
      <p>
        We now have a single number, <code>1.6322</code>, that quantifies our model&apos;s total error. Our goal is to
        make this number as small as possible. Notice that the <code>loss</code> tensor also has a <code>grad_fn</code>,
        because it&apos;s the result of operations on our parameters. It&apos;s the root of our computation graph.
      </p>
      <h3 id="s6-2">
        6.2. The Magic Command: <code>loss.backward()</code>
      </h3>
      <p>
        This is where the magic of Autograd happens. With a single command, we tell PyTorch to send a signal backward
        from the <code>loss</code> through the entire computation graph it built during the forward pass.
      </p>
      <p>
        This command calculates the gradient of the <code>loss</code> with respect to every single parameter that has{' '}
        <code>requires_grad=True</code>. In our case, it will compute:
      </p>
      <ul>
        <li>
          <code>{'∂L/∂W'}</code> (the gradient of the Loss with respect to our Weight <code>W</code>)
        </li>
        <li>
          <code>{'∂L/∂b'}</code> (the gradient of the Loss with respect to our Bias <code>b</code>)
        </li>
      </ul>
      <Code lang="python">{`# The backward pass
loss.backward()`}</Code>
      <p>
        <strong>Output:</strong>{' '}
        <em>(There is no direct output, but something very important has happened in the background.)</em>
      </p>
      <p>
        PyTorch has now populated the <code>.grad</code> attribute for our <code>W</code> and <code>b</code> tensors.
      </p>
      <h3 id="s6-3">
        6.3. Inspecting the Result: The <code>.grad</code> Attribute
      </h3>
      <p>
        The <code>.grad</code> attribute now holds the gradient for each parameter. This is the &quot;signal&quot; that
        tells us how to adjust our knobs.
      </p>
      <Code lang="python">{`# The gradients are now stored in the .grad attribute of our parameters
print(f"Gradient for W (∂L/∂W):\\n {W.grad}\\n")
print(f"Gradient for b (∂L/∂b):\\n {b.grad}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Gradient for W (∂L/∂W):
 tensor([[-1.0185]])

Gradient for b (∂L/∂b):
 tensor([-2.0673])`}</Code>
      <h4>How to Interpret These Gradients:</h4>
      <ul>
        <li>
          <strong>
            <code>W.grad</code> is -1.0185:
          </strong>{' '}
          The negative sign is key. It means that if we were to <em>increase</em> <code>W</code>, the loss would{' '}
          <em>decrease</em>. The gradient points in the direction of the steepest <em>increase</em> in loss, so
          we&apos;ll want to move in the opposite direction.
        </li>
        <li>
          <strong>
            <code>b.grad</code> is -2.0673:
          </strong>{' '}
          Similarly, this tells us that increasing <code>b</code> will also decrease the loss.
        </li>
      </ul>
      <p>We now have everything we need to improve our model:</p>
      <ol>
        <li>A way to measure error (the loss).</li>
        <li>The exact direction to turn our parameter &quot;knobs&quot; to reduce that error (the gradients).</li>
      </ol>
      <p>
        We have completed the analysis. The final step is to actually <em>act</em> on this information—to update our
        weights and biases.
      </p>
      <p>
        This leads us to the heart of the training process. Let&apos;s move on to{' '}
        <strong>Part 7: The Training Loop - Gradient Descent in Action</strong>.
      </p>
      <h2 id="part-7">Part 7: The Training Loop - Gradient Descent From Scratch</h2>
      <p>
        This is the heart of the entire deep learning process. The <strong>Training Loop</strong> repeatedly executes
        the forward and backward passes, incrementally updating the model&apos;s parameters to minimize the loss. This
        process is called <strong>Gradient Descent</strong>.
      </p>
      <p>
        <strong>The Analogy:</strong> We&apos;re standing on a foggy mountain (the loss landscape) and want to get to
        the lowest valley (minimum loss). We can&apos;t see the whole map, but we can feel the slope of the ground
        beneath our feet (the gradients). The training loop is the process of taking a small step downhill, feeling the
        slope again, taking another step, and repeating until we reach the bottom.
      </p>
      <p>Our goal is to implement this &quot;step-by-step&quot; descent from scratch.</p>
      <h3 id="s7-1">7.1. The Algorithm: Gradient Descent</h3>
      <p>
        The core update rule for gradient descent was promised in the very beginning, and now we can finally implement
        it:
      </p>
      <p>
        <code>{'θ_t+1 = θ_t - η * ∇_θ L'}</code>
      </p>
      <p>Let&apos;s translate this from math to our context:</p>
      <ul>
        <li>
          <code>{'θ'}</code>: Represents all our parameters, <code>W</code> and <code>b</code>.
        </li>
        <li>
          <code>{'η'}</code> (eta): The <strong>learning rate</strong>, a small number that controls how big of a step
          we take.
        </li>
        <li>
          <code>{'∇_θ L'}</code>: The gradient of the loss with respect to our parameters, which we now have in{' '}
          <code>W.grad</code> and <code>b.grad</code>.
        </li>
      </ul>
      <p>So, the update rules for our model are:</p>
      <ol>
        <li>
          <code>{'W_new = W_old - learning_rate * W.grad'}</code>
        </li>
        <li>
          <code>{'b_new = b_old - learning_rate * b.grad'}</code>
        </li>
      </ol>
      <h3 id="s7-2">7.2. The Loop: Putting It All Together</h3>
      <p>
        Let&apos;s write a <code>for</code> loop that performs these steps for a set number of <code>epochs</code> (one
        epoch is one full pass through our training data).
      </p>
      <p>We will add two new, critical details inside the loop:</p>
      <ol>
        <li>
          <strong>
            <code>with torch.no_grad():</code>
          </strong>
          : The weight update step should <em>not</em> be part of the computation graph. It&apos;s an external
          intervention by the &quot;optimizer&quot; (us, in this case). We wrap it in this block to tell PyTorch,
          &quot;Don&apos;t track this operation for gradient purposes.&quot;
        </li>
        <li>
          <strong>
            <code>.grad.zero_()</code>
          </strong>
          : After we update our weights, we must manually reset the gradients to zero. If we don&apos;t, the gradients
          from the next backward pass will be <em>added</em> to the old ones, which is incorrect.
        </li>
      </ol>
      <Code lang="python">{`# Hyperparameters
learning_rate = 0.01
epochs = 100

# Let's re-initialize our random parameters
W = torch.randn(1, 1, requires_grad=True)
b = torch.randn(1, requires_grad=True)

print(f"Starting Parameters: W={W.item():.3f}, b={b.item():.3f}\\n")

# The Training Loop
for epoch in range(epochs):
    ### STEP 1 & 2: Forward Pass and Loss Calculation ###
    y_hat = X @ W + b
    loss = torch.mean((y_hat - y_true)**2)

    ### STEP 3: Backward Pass (Calculate Gradients) ###
    loss.backward()

    ### STEP 4: Update Parameters (The Gradient Descent Step) ###
    # We wrap this in no_grad() because this is not part of the model's computation
    with torch.no_grad():
        W -= learning_rate * W.grad
        b -= learning_rate * b.grad

    ### STEP 5: Zero the Gradients ###
    # We must reset the gradients for the next iteration
    W.grad.zero_()
    b.grad.zero_()

    # Optional: Print progress
    if epoch % 10 == 0:
        print(f"Epoch {epoch:02d}: Loss={loss.item():.4f}, W={W.item():.3f}, b={b.item():.3f}")

print(f"\\nFinal Parameters: W={W.item():.3f}, b={b.item():.3f}")
print(f"True Parameters:  W=2.000, b=1.000")`}</Code>
      <h3 id="s7-3">7.3. Watching the Model Learn</h3>
      <p>Let&apos;s look at the output. We can literally see the learning happen.</p>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Starting Parameters: W=-0.369, b=0.485

Epoch 00: Loss=4.1451, W=-0.347, b=0.505
Epoch 10: Loss=1.0454, W=0.485, b=0.887
Epoch 20: Loss=0.2917, W=0.970, b=1.077
Epoch 30: Loss=0.1068, W=1.251, b=1.155
Epoch 40: Loss=0.0592, W=1.422, b=1.178
Epoch 50: Loss=0.0441, W=1.528, b=1.178
Epoch 60: Loss=0.0381, W=1.600, b=1.168
Epoch 70: Loss=0.0354, W=1.650, b=1.154
Epoch 80: Loss=0.0339, W=1.685, b=1.140
Epoch 90: Loss=0.0329, W=1.711, b=1.127

Final Parameters: W=1.731, b=1.115
True Parameters:  W=2.000, b=1.000`}</Code>
      <p>This table is the most beautiful thing in deep learning. We can see:</p>
      <ol>
        <li>
          The <strong>Loss</strong> is steadily decreasing, from a high of <code>4.1451</code> down to{' '}
          <code>0.0329</code>. The model is getting less wrong.
        </li>
        <li>
          The{' '}
          <strong>
            Weight <code>W</code>
          </strong>{' '}
          is moving from its random start (<code>-0.369</code>) towards the true value of <code>2.0</code>.
        </li>
        <li>
          The{' '}
          <strong>
            Bias <code>b</code>
          </strong>{' '}
          is moving from its random start (<code>0.485</code>) towards the true value of <code>1.0</code>.
        </li>
      </ol>
      <p>
        It works! We have successfully implemented the entire gradient descent algorithm from scratch using raw PyTorch
        tensors and Autograd. We have built a machine that learns.
      </p>
      <hr />
      <p>
        This &quot;from scratch&quot; approach gave us deep insight into the mechanics. However, it&apos;s also verbose
        and error-prone. What if we had 50 layers? Manually updating each parameter and zeroing its gradient would be a
        nightmare.
      </p>
      <p>
        This is why PyTorch provides professional abstractions. Let&apos;s start exploring them by looking at pre-built
        layers. Let&apos;s move on to{' '}
        <strong>
          Part 8: Professional Building Blocks - <code>torch.nn</code> Layers
        </strong>
        .
      </p>
      <h2 id="part-8">
        Part 8: Professional Building Blocks - <code>torch.nn</code> Layers
      </h2>
      <p>
        Manually creating and managing weights (<code>W</code>) and biases (<code>b</code>) is great for understanding
        the fundamentals, but it doesn&apos;t scale. As models get more complex, we need a better way to organize our
        parameters.
      </p>
      <p>
        This is where the <code>torch.nn</code> module comes in. It&apos;s a library of pre-built layers and tools that
        form the backbone of virtually all PyTorch models.
      </p>
      <p>
        <strong>The Analogy:</strong> If raw tensors are like clay, <code>torch.nn</code> layers are like pre-made,
        standardized LEGO bricks. You can still build anything you want, but the process is faster, more robust, and
        easier to understand.
      </p>
      <p>
        Our goal is to learn about the most essential &quot;bricks&quot; in this toolkit, especially those relevant for
        building LLMs.
      </p>
      <h3 id="s8-1">
        8.1. The Workhorse: <code>torch.nn.Linear</code>
      </h3>
      <p>
        The <code>torch.nn.Linear</code> layer does exactly what our manual <code>{'X @ W + b'}</code> operation did.
        It&apos;s a container that holds the <code>W</code> and <code>b</code> tensors for a linear transformation and
        performs the operation for us.
      </p>
      <p>Let&apos;s see how it replaces our manual setup.</p>
      <Code lang="python">{`# The input to our model has 1 feature (D_in=1)
# The output of our model is 1 value (D_out=1)
D_in = 1
D_out = 1

# Create a Linear layer
linear_layer = torch.nn.Linear(in_features=D_in, out_features=D_out)

# You can inspect the randomly initialized parameters inside
print(f"Layer's Weight (W): {linear_layer.weight}\\n")
print(f"Layer's Bias (b): {linear_layer.bias}\\n")

# You use it just like a function. Let's pass our data X through it.
# This performs the forward pass: X @ W.T + b
# (Note: nn.Linear stores W as (D_out, D_in), so it uses a transpose)
y_hat_nn = linear_layer(X)

print(f"Output of nn.Linear (first 3 rows):\\n {y_hat_nn[:3]}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Layer's Weight (W): Parameter containing:
tensor([[-0.9238]], requires_grad=True)

Layer's Bias (b): Parameter containing:
tensor([0.7699], requires_grad=True)

Output of nn.Linear (first 3 rows):
 tensor([[1.2494],
        [1.0089],
        [1.0827]], grad_fn=<SliceBackward0>)`}</Code>
      <p>
        Notice that <code>linear_layer.weight</code> and <code>linear_layer.bias</code> are of type{' '}
        <code>Parameter</code>. This is a special kind of tensor that automatically has <code>requires_grad=True</code>{' '}
        and tells PyTorch, &quot;This is a parameter that belongs to an <code>nn.Module</code>.&quot;
      </p>
      <h3 id="s8-2">8.2. Introducing Non-Linearity: Activation Functions</h3>
      <p>
        Linear models are powerful, but they are fundamentally limited: stacking multiple linear layers on top of each
        other is mathematically the same as just having one larger linear layer. They can only learn linear
        relationships.
      </p>
      <p>
        To learn complex, real-world patterns, neural networks need to introduce &quot;kinks&quot; or non-linearities
        between these linear layers. This is the job of an <strong>activation function</strong>.
      </p>
      <p>Let&apos;s explore the three most important ones.</p>
      <hr />
      <h4>
        <code>nn.ReLU</code> (Rectified Linear Unit)
      </h4>
      <p>
        This is the most common activation function for general-purpose neural networks. Its rule is incredibly simple:
        if the input <code>x</code> is negative, the output is <code>0</code>. If the input <code>x</code> is positive,
        the output is <code>x</code>.
      </p>
      <ul>
        <li>
          <strong>Formula:</strong> <code>ReLU(x) = max(0, x)</code>
        </li>
        <li>
          <strong>Behavior:</strong> It &quot;turns off&quot; neurons that have a negative activation.
        </li>
        <li>
          <strong>Learnable Parameters:</strong> No. It&apos;s a fixed mathematical function.
        </li>
      </ul>
      <Code lang="python">{`# Create a ReLU activation function layer
relu = torch.nn.ReLU()

# Let's create some sample data with positive and negative values
sample_data = torch.tensor([-2.0, -0.5, 0.0, 0.5, 2.0])

# Apply the activation
activated_data = relu(sample_data)

print(f"Original Data:      {sample_data}")
print(f"Data after ReLU:    {activated_data}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Original Data:      tensor([-2.0000, -0.5000,  0.0000,  0.5000,  2.0000])
Data after ReLU:    tensor([0.0000, 0.0000, 0.0000, 0.5000, 2.0000])`}</Code>
      <p>As you can see, all negative inputs were clamped to zero, while positive inputs remained unchanged.</p>
      <hr />
      <h4>
        <code>nn.GELU</code> (Gaussian Error Linear Unit)
      </h4>
      <p>
        This is the modern standard for high-performance models, especially Transformers like BERT and GPT. It&apos;s a
        smoother, &quot;probabilistic&quot; version of ReLU. Instead of a hard &quot;off&quot; switch at zero, it
        smoothly de-weights inputs based on their magnitude.
      </p>
      <ul>
        <li>
          <strong>Formula:</strong> The exact formula is <code>{'GELU(x) = x * Φ(x)'}</code>, where{' '}
          <code>{'Φ(x)'}</code> is the Cumulative Distribution Function (CDF) of the standard normal distribution. A
          common approximation is:
          <Eq>{r`\text{GELU}(x) \approx 0.5x \left(1 + \tanh\left[\sqrt{\frac{2}{\pi}}\left(x + 0.044715x^3\right)\right]\right)`}</Eq>
        </li>
        <li>
          <strong>Behavior:</strong> It acts like ReLU for large positive values, but it smoothly curves to zero for
          negative values, allowing some gradient to flow through even for negative inputs.
        </li>
        <li>
          <strong>Learnable Parameters:</strong> No. It&apos;s a fixed mathematical function.
        </li>
      </ul>
      <Code lang="python">{`# Create a GELU activation function layer
gelu = torch.nn.GELU()

# Use the same sample data
sample_data = torch.tensor([-2.0, -0.5, 0.0, 0.5, 2.0])

# Apply the activation
activated_data = gelu(sample_data)

print(f"Original Data:      {sample_data}")
print(f"Data after GELU:    {activated_data}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Original Data:      tensor([-2.0000, -0.5000,  0.0000,  0.5000,  2.0000])
Data after GELU:    tensor([-0.0455, -0.1545,  0.0000,  0.3455,  1.9545])`}</Code>
      <p>
        Notice the difference from ReLU: the negative inputs are not zero but are &quot;squashed&quot; towards zero.
        This smoother behavior has been shown to lead to better performance in state-of-the-art models.
      </p>
      <hr />
      <h4>
        <code>nn.Softmax</code>
      </h4>
      <p>
        Softmax is a special activation function used almost exclusively on the{' '}
        <strong>final output layer of a classification model</strong>. Its job is to take a vector of raw, unbounded
        scores (called <strong>logits</strong>) and convert them into a probability distribution.
      </p>
      <ul>
        <li>
          <strong>Formula:</strong> For a vector of logits <code>z = [z_1, z_2, ..., z_K]</code>, the Softmax of the
          i-th element is:<Eq>{r`\text{Softmax}(z_i) = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}`}</Eq>
        </li>
        <li>
          <strong>Behavior:</strong> It exponentiates every logit (making them all positive) and then normalizes them by
          dividing by the sum of all exponentiated logits. The result is a vector where:
          <ol>
            <li>Every element is between 0 and 1.</li>
            <li>All elements sum to 1.</li>
          </ol>
        </li>
        <li>
          <strong>Learnable Parameters:</strong> It has <strong>no learnable parameters</strong>. It&apos;s a fixed
          normalization function. The model learns by adjusting the <em>logits</em> that are fed <em>into</em> the
          Softmax.
        </li>
      </ul>
      <Code lang="python">{`# Softmax must be told which dimension contains the scores to be normalized.
# For a batch of predictions, this is typically the last dimension (dim=-1 or dim=1).
softmax = torch.nn.Softmax(dim=-1)

# Let's create some sample logits for a batch of 2 items, with 4 possible classes
# A higher number means the model is more confident in that class.
logits = torch.tensor([
    [1.0, 3.0, 0.5, 1.5],  # Logits for item 1
    [-1.0, 2.0, 1.0, 0.0]   # Logits for item 2
])

# Apply the softmax
probabilities = softmax(logits)

print(f"Original Logits:\\n {logits}\\n")
print(f"Output Probabilities:\\n {probabilities}\\n")
print(f"Sum of probabilities for item 1: {probabilities[0].sum()}")
print(f"Sum of probabilities for item 2: {probabilities[1].sum()}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Original Logits:
 tensor([[ 1.0000,  3.0000,  0.5000,  1.5000],
        [-1.0000,  2.0000,  1.0000,  0.0000]])

Output Probabilities:
 tensor([[0.1150, 0.6558, 0.0543, 0.1749],
        [0.0263, 0.5855, 0.2155, 0.1727]])

Sum of probabilities for item 1: 1.0
Sum of probabilities for item 2: 1.0`}</Code>
      <p>
        Look at the output for item 1: the logit <code>3.0</code> was by far the highest, and after Softmax, it
        corresponds to the highest probability, <code>0.6558</code>. The function has turned the model&apos;s raw
        confidence scores into a clean, interpretable probability distribution.
      </p>
      <h3 id="s8-3">8.3. Essential Layers for LLMs</h3>
      <p>
        The <code>torch.nn</code> module contains many layers, but the following three are non-negotiable building
        blocks for any Transformer-based Large Language Model. Understanding them is understanding a significant portion
        of how an LLM is built.
      </p>
      <hr />
      <h4>
        <code>nn.Embedding</code>
      </h4>
      <p>
        <strong>Concept:</strong> Computers don&apos;t understand words; they understand numbers. An{' '}
        <code>Embedding</code> layer is the bridge between human language and the model&apos;s internal world of
        vectors. It acts as a learnable lookup table where each word (or token) in a vocabulary is mapped to a dense
        vector of real numbers. The core idea is that through training, the model will learn to place words with similar
        meanings closer together in this vector space.
      </p>
      <p>
        <strong>The Math:</strong> This isn&apos;t a complex formula, but a direct lookup. If you have a weight matrix{' '}
        <strong>W</strong> of shape <code>(vocab_size, embedding_dim)</code>, the embedding for the token with index{' '}
        <code>i</code> is simply the <code>i</code>-th row of that matrix. <code>Embedding(i) = W[i, :]</code>
      </p>
      <p>
        <strong>Learnable Parameters:</strong> Yes. The entire embedding matrix <strong>W</strong> is typically the
        largest single set of parameters in a model and is updated during training via backpropagation.
      </p>
      <p>
        <strong>The Code:</strong>
      </p>
      <Code lang="python">{`# --- nn.Embedding ---
# Let's define a small vocabulary and embedding size
vocab_size = 10       # We have 10 unique words in our language
embedding_dim = 3     # Each word will be represented by a vector of size 3

# Create the embedding layer
embedding_layer = torch.nn.Embedding(num_embeddings=vocab_size, embedding_dim=embedding_dim)

# Input: A batch of tokenized sentences. Let's make a batch of 1 sentence with 4 words.
# The numbers are the integer IDs for each word in our vocabulary.
input_ids = torch.tensor([[1, 5, 0, 8]]) # Shape: (batch_size=1, sequence_length=4)

# Get the vectors for our sentence
word_vectors = embedding_layer(input_ids)

print(f"Embedding Layer's Weight Matrix (shape {embedding_layer.weight.shape}):\\n {embedding_layer.weight.data}\\n")
print(f"Input Token IDs (shape {input_ids.shape}):\\n {input_ids}\\n")
print(f"Output Word Vectors (shape {word_vectors.shape}):\\n {word_vectors}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Embedding Layer's Weight Matrix (shape torch.Size([10, 3])):
 tensor([[-0.2621, -0.6277,  0.5184],  # Row 0
        [-0.4357, -0.2804, -0.1989],  # Row 1
        [-0.2117,  0.2210,  1.5999],  # Row 2
        [-0.6728, -0.1887,  1.3213],  # Row 3
        [-0.4328,  0.4285,  0.5066],  # Row 4
        [-0.0766,  0.2828, -1.1686],  # Row 5
        [-0.4708,  0.2523,  1.1925],  # Row 6
        [-0.1950, -1.7374,  0.9231],  # Row 7
        [-0.8872, -0.2113, -0.2291],  # Row 8
        [-0.1044, -1.0427,  1.3323]]) # Row 9

Input Token IDs (shape torch.Size([1, 4])):
 tensor([[1, 5, 0, 8]])

Output Word Vectors (shape torch.Size([1, 4, 3])):
 tensor([[[-0.4357, -0.2804, -0.1989],   # Vector corresponding to ID 1
         [-0.0766,  0.2828, -1.1686],   # Vector corresponding to ID 5
         [-0.2621, -0.6277,  0.5184],   # Vector corresponding to ID 0
         [-0.8872, -0.2113, -0.2291]]], grad_fn=<EmbeddingBackward0>)`}</Code>
      <p>
        <strong>What&apos;s Going On:</strong> The output tensor has shape <code>(1, 4, 3)</code>. For each of the 4
        input token IDs, the layer looked up the corresponding row in its internal weight matrix and returned the
        3-dimensional vector. You can verify that the first vector in the output matches row 1 of the weight matrix, the
        second matches row 5, and so on.
      </p>
      <hr />
      <h4>
        <code>nn.LayerNorm</code> (Layer Normalization)
      </h4>
      <p>
        <strong>Concept:</strong> As data flows through many layers of a deep network, the scale of the numbers
        (activations) can explode or vanish, making training unstable. Layer Normalization is a powerful technique that
        stabilizes training by re-centering and re-scaling the activations. Unlike other normalization methods (like
        BatchNorm), it normalizes the features <em>for each individual data sample in the batch independently</em>. This
        makes it perfect for variable-length sequences in LLMs.
      </p>
      <p>
        <strong>The Math:</strong> For an input vector <strong>x</strong> within a single data sample, LayerNorm
        performs the following steps:
      </p>
      <ol>
        <li>
          Calculate the mean <code>{'μ'}</code> and variance <code>{'σ²'}</code> of the elements in <strong>x</strong>.
          <Eq>{r`\mu = \frac{1}{H}\sum_{i=1}^{H} x_i \quad \quad \sigma^2 = \frac{1}{H}\sum_{i=1}^{H} (x_i - \mu)^2`}</Eq>
        </li>
        <li>
          Normalize <strong>x</strong> to have a mean of 0 and a variance of 1. A small <code>{'ε'}</code> (epsilon) is
          added for numerical stability to avoid division by zero.
          <Eq>{r`\hat{x}_i = \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}}`}</Eq>
        </li>
        <li>
          Scale and shift the normalized output using two learnable parameters, <strong>γ</strong> (gamma, the weight)
          and <strong>β</strong> (beta, the bias).<Eq>{r`y_i = \gamma \hat{x}_i + \beta`}</Eq>
        </li>
      </ol>
      <p>
        <strong>Learnable Parameters:</strong> Yes. <strong>γ</strong> and <strong>β</strong> are learnable. They allow
        the network to learn the optimal scale and shift for the normalized activations. It can even learn to undo the
        normalization if that&apos;s what the task requires.
      </p>
      <p>
        <strong>The Code:</strong>
      </p>
      <Code lang="python">{`# --- nn.LayerNorm ---
# LayerNorm needs to know the shape of the features it's normalizing.
# Our word vectors from the embedding example have a feature dimension of 3.
feature_dim = 3
norm_layer = torch.nn.LayerNorm(normalized_shape=feature_dim)

# Input: A batch of feature vectors. Let's create one.
input_features = torch.tensor([[[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]]]) # Shape (1, 2, 3)

# Apply the normalization
normalized_features = norm_layer(input_features)

# Let's check the mean and standard deviation of the output
output_mean = normalized_features.mean(dim=-1)
output_std = normalized_features.std(dim=-1)

print(f"Input Features:\\n {input_features}\\n")
print(f"Normalized Features:\\n {normalized_features}\\n")
print(f"Mean of each output vector (should be ~0): {output_mean}")
print(f"Std Dev of each output vector (should be ~1): {output_std}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Input Features:
 tensor([[[1., 2., 3.],
         [4., 5., 6.]]])

Normalized Features:
 tensor([[[-1.2247,  0.0000,  1.2247],
         [-1.2247,  0.0000,  1.2247]]], grad_fn=<NativeLayerNormBackward0>)

Mean of each output vector (should be ~0): tensor([[-0.0000, -0.0000]], grad_fn=<MeanBackward1>)
Std Dev of each output vector (should be ~1): tensor([[1.2247, 1.2247]], grad_fn=<StdBackward0>)`}</Code>
      <p>
        <strong>What&apos;s Going On:</strong> LayerNorm operated on the last dimension (the feature dimension of size
        3). For the first vector <code>[1, 2, 3]</code>, it calculated its mean (2.0) and standard deviation (~0.816),
        then normalized it to get <code>[-1.22, 0.0, 1.22]</code>. This new vector now has a mean of 0 and a standard
        deviation of 1 (ignoring small floating point inaccuracies). The same independent process happened for the
        second vector <code>[4, 5, 6]</code>. Note that the std dev is 1.2247 not 1, because it&apos;s sample standard
        deviation, not population standard deviation.
      </p>
      <hr />
      <h4>
        <code>nn.Dropout</code>
      </h4>
      <p>
        <strong>Concept:</strong> Dropout is a simple but remarkably effective regularization technique to prevent
        overfitting. During training, it randomly sets a fraction of the input tensor&apos;s elements to zero at each
        forward pass. This forces the network to learn redundant representations and prevents it from becoming too
        reliant on any single neuron. It&apos;s like forcing a team to practice with random members missing, making the
        whole team more robust and collaborative.
      </p>
      <p>
        <strong>The Math:</strong> During training, for each element <code>x_i</code> in the input tensor:
      </p>
      <Eq>{r`y_i =
\begin{cases}
  0 & \text{with probability } p \\
  \frac{x_i}{1-p} & \text{with probability } 1-p
\end{cases}`}</Eq>
      <p>
        The scaling by <code>1 / (1-p)</code> is crucial. It ensures that the expected sum of the outputs remains the
        same as the sum of the inputs, so subsequent layers don&apos;t have to adjust their learning based on whether
        dropout is on or off.
      </p>
      <p>
        <strong>Learnable Parameters:</strong> No. It&apos;s a random process controlled by a fixed hyperparameter{' '}
        <code>p</code>.
      </p>
      <p>
        <strong>The Code:</strong>
      </p>
      <Code lang="python">{`# --- nn.Dropout ---
# Create a dropout layer that will zero out 50% of its inputs
dropout_layer = torch.nn.Dropout(p=0.5)

# Input: A simple tensor of ones so we can see the effect clearly.
input_tensor = torch.ones(1, 10) # Shape (1, 10)

# IMPORTANT: Dropout is only active during training. You must tell the layer
# it's in training mode with .train() or evaluation mode with .eval().
dropout_layer.train() # Activate dropout
output_during_train = dropout_layer(input_tensor)

dropout_layer.eval() # Deactivate dropout
output_during_eval = dropout_layer(input_tensor)

print(f"Input Tensor:\\n {input_tensor}\\n")
print(f"Output during training (randomly zeroed and scaled):\\n {output_during_train}\\n")
print(f"Output during evaluation (identity function):\\n {output_during_eval}")`}</Code>
      <p>
        <strong>Output:</strong> (Your random zeros will be in different positions)
      </p>
      <Code>{`Input Tensor:
 tensor([[1., 1., 1., 1., 1., 1., 1., 1., 1., 1.]])

Output during training (randomly zeroed and scaled):
 tensor([[0., 2., 2., 0., 0., 0., 2., 2., 0., 2.]])

Output during evaluation (identity function):
 tensor([[1., 1., 1., 1., 1., 1., 1., 1., 1., 1.]])`}</Code>
      <p>
        <strong>What&apos;s Going On:</strong>
      </p>
      <ul>
        <li>
          During training, roughly half (p=0.5) of the elements were set to <code>0</code>. The remaining elements were
          scaled up from <code>1.0</code> to <code>2.0</code> (which is <code>1.0 / (1 - 0.5)</code>).
        </li>
        <li>
          During evaluation, the dropout layer acted as an &quot;identity&quot; function, passing the input through
          unchanged. This is critical—you want to use your full, trained network to make predictions, not a randomly
          disabled one.
        </li>
      </ul>
      <hr />
      <p>
        We have now done a deep dive into the professional LEGO bricks provided by <code>torch.nn</code>. We are ready
        to assemble them into a coherent structure. Let&apos;s move on to{' '}
        <strong>Part 9: Assembling Models &amp; The Professional Training Loop</strong>.
      </p>
      <h2 id="part-9">Part 9: Assembling Models &amp; The Professional Training Loop</h2>
      <p>
        In Part 7, our &quot;model&quot; was just a loose collection of tensors (<code>W</code>, <code>b</code>) and our
        training loop was a manual, step-by-step procedure. This is not sustainable. PyTorch provides two core
        abstractions to solve this: <code>nn.Module</code> to organize our model architecture and{' '}
        <code>torch.optim</code> to automate the optimization process.
      </p>
      <p>
        <strong>The Analogy:</strong> If <code>nn.Linear</code> and other layers are the LEGO bricks, then{' '}
        <code>nn.Module</code> is the <strong>instruction booklet and the baseplate</strong>. It provides a standard
        structure for defining how your bricks connect. <code>torch.optim</code> is the <strong>skilled builder</strong>{' '}
        who knows exactly how to adjust the bricks (parameters) according to the instructions (gradients).
      </p>
      <p>
        Our goal is to refactor our entire &quot;from scratch&quot; code into the clean, standard, and scalable PyTorch
        style.
      </p>
      <h3 id="s9-1">
        9.1. The Model Blueprint: <code>class MyModel(nn.Module)</code>
      </h3>
      <p>
        Every PyTorch model is a Python class that inherits from <code>torch.nn.Module</code>. This base class provides
        a huge amount of functionality, like tracking all nested layers and their parameters. You only need to define
        two special methods:
      </p>
      <ol>
        <li>
          <code>__init__(self)</code>: The <strong>constructor</strong>. This is where you{' '}
          <strong>define and initialize</strong> all the layers your model will use (e.g., <code>nn.Linear</code>,{' '}
          <code>nn.ReLU</code>). These layers are stored as attributes of the class (e.g., <code>self.layer1</code>).
        </li>
        <li>
          <code>forward(self, x)</code>: The <strong>data flow director</strong>. This is where you define how the input
          data <code>x</code> flows <em>through</em> the layers you defined in <code>__init__</code>. You call the
          layers like functions. The <code>forward</code> method is what gets executed when you call{' '}
          <code>model(input_data)</code>.
        </li>
      </ol>
      <p>Let&apos;s refactor our simple linear regression model into this professional structure.</p>
      <Code lang="python">{`import torch.nn as nn

# Inherit from nn.Module
class LinearRegressionModel(nn.Module):
    def __init__(self, in_features, out_features):
        # Call the constructor of the parent class (nn.Module)
        super().__init__()
        # Define the single layer we will use
        self.linear_layer = nn.Linear(in_features, out_features)

    def forward(self, x):
        # Define the forward pass: just pass the input through our one layer
        return self.linear_layer(x)

# Instantiate the model
# D_in = 1 feature, D_out = 1 output
model = LinearRegressionModel(in_features=1, out_features=1)

# nn.Module automatically finds all the parameters for you!
print("Model Architecture:")
print(model)
print("\\nModel Parameters:")
for name, param in model.named_parameters():
    print(f"{name}: {param.data}")`}</Code>
      <p>
        <strong>Output:</strong>
      </p>
      <Code>{`Model Architecture:
LinearRegressionModel(
  (linear_layer): Linear(in_features=1, out_features=1, bias=True)
)

Model Parameters:
linear_layer.weight: tensor([[-0.5186]])
linear_layer.bias: tensor([0.4820])`}</Code>
      <p>Look how clean that is! All our parameters are neatly organized inside the model object.</p>
      <h3 id="s9-2">
        9.2. The Optimizer: <code>torch.optim</code>
      </h3>
      <p>
        Next, we replace our manual weight update step: <code>{'W -= learning_rate * W.grad'}</code>. An{' '}
        <strong>optimizer</strong> from the <code>torch.optim</code> library encapsulates this logic. We give it the
        model&apos;s parameters to manage and a learning rate.
      </p>
      <p>The most common optimizers are:</p>
      <ul>
        <li>
          <code>optim.SGD</code>: Stochastic Gradient Descent. This is exactly what we implemented manually.
        </li>
        <li>
          <code>optim.Adam</code>: A more advanced, adaptive optimizer that is often the default choice for training
          deep neural networks. It adjusts the learning rate for each parameter individually.
        </li>
      </ul>
      <Code lang="python">{`import torch.optim as optim

# Hyperparameters
learning_rate = 0.01

# Create an Adam optimizer
# We pass model.parameters() to tell the optimizer which tensors it should manage.
optimizer = optim.Adam(model.parameters(), lr=learning_rate)

# We also use a pre-built loss function from torch.nn
loss_fn = nn.MSELoss() # Mean Squared Error Loss`}</Code>
      <h3 id="s9-3">9.3. The Final, Clean Training Loop</h3>
      <p>
        Now we can rewrite our training loop. The five manual steps are replaced by three elegant, high-level commands.
        This is the universal training loop pattern you will see in 99% of PyTorch code.
      </p>
      <p>
        <strong>The Three-Line Mantra:</strong>
      </p>
      <ol>
        <li>
          <code>optimizer.zero_grad()</code>: Replaces our manual <code>.grad.zero_()</code> for all parameters.
        </li>
        <li>
          <code>loss.backward()</code>: Same as before, calculates the gradients for all parameters.
        </li>
        <li>
          <code>optimizer.step()</code>: Replaces our manual weight update for all parameters using the logic of the
          chosen optimizer (e.g., Adam).
        </li>
      </ol>
      <Code lang="python">{`# The professional training loop
epochs = 100

for epoch in range(epochs):
    ### FORWARD PASS ###
    # Use the model to make a prediction
    y_hat = model(X)

    ### CALCULATE LOSS ###
    # Use our pre-built loss function
    loss = loss_fn(y_hat, y_true)

    ### THE THREE-LINE MANTRA ###
    # 1. Zero the gradients from the previous iteration
    optimizer.zero_grad()
    # 2. Compute gradients for this iteration
    loss.backward()
    # 3. Update the parameters
    optimizer.step()

    # Optional: Print progress
    if epoch % 10 == 0:
        # We can access the learned parameters through the model object
        w_learned = model.linear_layer.weight.item()
        b_learned = model.linear_layer.bias.item()
        print(f"Epoch {epoch:02d}: Loss={loss.item():.4f}, W={w_learned:.3f}, b={b_learned:.3f}")`}</Code>
      <p>
        <strong>Output:</strong> (Starts from different random values but converges similarly)
      </p>
      <Code>{`Epoch 00: Loss=2.6515, W=-0.519, b=0.482
Epoch 10: Loss=1.7011, W=-0.219, b=0.582
Epoch 20: Loss=0.9706, W=0.117, b=0.678
Epoch 30: Loss=0.4805, W=0.456, b=0.767
Epoch 40: Loss=0.2078, W=0.768, b=0.846
Epoch 50: Loss=0.0886, W=1.031, b=0.912
Epoch 60: Loss=0.0435, W=1.238, b=0.963
Epoch 70: Loss=0.0270, W=1.391, b=1.000
Epoch 80: Loss=0.0221, W=1.499, b=1.025
Epoch 90: Loss=0.0210, W=1.571, b=1.042`}</Code>
      <p>
        We achieved the same result—a learning system that finds the underlying pattern in the data—but our code is now
        organized, scalable, and uses the standard, optimized tools provided by the PyTorch library.
      </p>
      <hr />
      <p>
        We have completed the full journey from raw tensors to a professional PyTorch workflow. We understand not just{' '}
        <em>what</em> the code does, but <em>why</em> it&apos;s designed that way, because we built the
        &quot;manual&quot; version first.
      </p>
      <p>
        The final step is to connect this simple model to the state-of-the-art giants. Let&apos;s move on to our
        conclusion, <strong>Part 10: The Big Picture - From Our Model to an LLM</strong>.
      </p>
      <h2 id="part-10">Part 10: The Big Picture - From Our Model to an LLM</h2>
      <p>
        We have come a long way. We started with a simple <code>torch.Tensor</code>, manually calculated gradients, and
        built a learning machine from scratch. Then, we refactored it using professional tools like{' '}
        <code>nn.Module</code> and <code>torch.optim</code>.
      </p>
      <p>
        You might be thinking, &quot;This is great for a toy linear regression model, but how does this relate to a
        massive, complex Large Language Model like GPT or Llama?&quot;
      </p>
      <p>
        The answer is simple:{' '}
        <strong>
          It&apos;s not an analogy. You have learned the exact, fundamental components and the universal process used to
          train them.
        </strong>
      </p>
      <p>
        The difference between our model and an LLM is not one of kind, but one of{' '}
        <strong>scale and architecture</strong>.
      </p>
      <h3 id="s10-1">10.1. The Direct Link: The Transformer&apos;s Feed-Forward Network</h3>
      <p>
        Every block in a Transformer (the architecture behind all modern LLMs) contains a sub-component called a{' '}
        <strong>Feed-Forward Network (FFN)</strong>. Its job is to process the information refined by the attention
        mechanism.
      </p>
      <p>
        What does this FFN look like? It&apos;s just a simple two-layer Multi-Layer Perceptron (MLP). You already have
        all the knowledge to build one. Here is the code for a standard FFN, written as an <code>nn.Module</code>, using
        only the bricks we learned in Part 8.
      </p>
      <Code lang="python">{`import torch.nn as nn

class FeedForwardNetwork(nn.Module):
    def __init__(self, embedding_dim, ffn_dim):
        super().__init__()
        # In an LLM, embedding_dim might be 4096, ffn_dim might be 11000
        
        # We use the LEGO bricks we already know:
        self.layer1 = nn.Linear(embedding_dim, ffn_dim)
        self.activation = nn.GELU()
        self.layer2 = nn.Linear(ffn_dim, embedding_dim)
        # We could add Dropout here as well

    def forward(self, x):
        # The data flow is exactly what you'd expect:
        x = self.layer1(x)
        x = self.activation(x)
        x = self.layer2(x)
        return x

# You can now read and understand this code perfectly.
# It's a direct application of what we learned in Parts 8 & 9.`}</Code>
      <p>
        The FFN inside a multi-billion parameter model is literally this simple. The model&apos;s complexity comes from
        stacking dozens of these Transformer blocks, each containing an FFN and a self-attention mechanism (which itself
        is also built from <code>nn.Linear</code> layers).
      </p>
      <h3 id="s10-2">10.2. A Sense of Scale</h3>
      <p>
        The core operations are identical, but the size of the tensors is staggering. Let&apos;s compare the{' '}
        <code>W</code> matrix from our linear regression model to the weight matrix in just one FFN layer of an LLM.
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Our Toy Model</th>
              <th>A Typical LLM (e.g., Llama 3 8B)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>Model</strong>
              </td>
              <td>
                <code>LinearRegressionModel</code>
              </td>
              <td>
                <code>Transformer</code>
              </td>
            </tr>
            <tr>
              <td>
                <strong>Layer</strong>
              </td>
              <td>
                <code>nn.Linear</code>
              </td>
              <td>
                <code>nn.Linear</code> (inside an FFN)
              </td>
            </tr>
            <tr>
              <td>
                <strong>
                  Weight Matrix <code>W</code> Shape
                </strong>
              </td>
              <td>
                <code>(1, 1)</code>
              </td>
              <td>
                <code>(4096, 14336)</code>
              </td>
            </tr>
            <tr>
              <td>
                <strong>Matrix Multiplication</strong>
              </td>
              <td>
                <code>{'X @ W'}</code>
              </td>
              <td>
                <code>{'X @ W'}</code>
              </td>
            </tr>
            <tr>
              <td>
                <strong>Total Parameters</strong>
              </td>
              <td>2</td>
              <td>~8,000,000,000</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The operation is the same: <code>torch.matmul</code>. The only difference is that one is a 1x1 dot product, and
        the other is a matrix multiplication involving hundreds of millions of values, which is why GPUs are essential.
      </p>
      <h3 id="s10-3">10.3. The Universal Truth of Training</h3>
      <p>
        Most importantly, the process we used to train our 2-parameter model is the <strong>exact same process</strong>{' '}
        used to train a multi-billion parameter LLM. The five-step logic is universal.
      </p>
      <p>
        Whether your <code>model</code> is our tiny <code>LinearRegressionModel</code> or a giant{' '}
        <code>Transformer</code>, the training loop is the same:
      </p>
      <ol>
        <li>
          <strong>Forward Pass:</strong> <code>y_hat = model(X)</code>
          <ul>
            <li>For us: A single linear layer.</li>
            <li>For an LLM: Dozens of Transformer blocks, each with attention and FFNs.</li>
          </ul>
        </li>
        <li>
          <strong>Calculate Loss:</strong> <code>loss = loss_fn(y_hat, y_true)</code>
          <ul>
            <li>For us: Mean Squared Error.</li>
            <li>For an LLM: Cross-Entropy Loss (for predicting the next token).</li>
          </ul>
        </li>
        <li>
          <strong>Zero Gradients:</strong> <code>optimizer.zero_grad()</code>
          <ul>
            <li>Identical.</li>
          </ul>
        </li>
        <li>
          <strong>Backward Pass:</strong> <code>loss.backward()</code>
          <ul>
            <li>Identical. Autograd handles the complexity no matter how deep the model is.</li>
          </ul>
        </li>
        <li>
          <strong>Update Parameters:</strong> <code>optimizer.step()</code>
          <ul>
            <li>Identical. The optimizer doesn&apos;t care if it&apos;s managing 2 parameters or 8 billion.</li>
          </ul>
        </li>
      </ol>
      <h3>You&apos;ve Done It</h3>
      <p>
        In this hour, we have journeyed from the most basic element—a single tensor—to understanding the engine that
        powers the largest and most complex AI models in the world.
      </p>
      <p>The &quot;magic&quot; of deep learning is gone, replaced by engineering. You now know that:</p>
      <ul>
        <li>
          A model is just an <code>nn.Module</code> containing layers.
        </li>
        <li>
          A layer is just a container for parameter tensors (<code>W</code>, <code>b</code>) that performs a
          mathematical operation.
        </li>
        <li>
          Learning is just the process of iteratively updating those parameters using gradients calculated by Autograd.
        </li>
      </ul>
      <p>
        You now understand the engine. You are ready to move on from <em>how</em> a model learns to <em>what</em> a
        model learns—to study the architecture of the Transformer itself, knowing that you have a solid foundation in
        the PyTorch tools and principles that bring it to life.
      </p>
    </>
  );
}
